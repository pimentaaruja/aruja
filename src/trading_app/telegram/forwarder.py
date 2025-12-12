from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

from trading_app.models import Signal
from trading_app.notifications.hub import NotificationHub
from trading_app.risk.risk_manager import RiskManager
from trading_app.settings.telegram_settings import TelegramSettings

from .client import TelegramApiCredentials, TelegramApiError, TelegramClient
from .formatter import TelegramSignalFormatter


class AttachmentProvider(Protocol):
    def latest_screenshot(self) -> Path | None: ...


@dataclass
class LatestFileAttachmentProvider:
    directories: tuple[Path, ...]
    patterns: tuple[str, ...] = ("*.png", "*.jpg", "*.jpeg")

    def latest_screenshot(self) -> Path | None:
        candidates: list[Path] = []
        for d in self.directories:
            if not d.exists() or not d.is_dir():
                continue
            for p in self.patterns:
                candidates.extend(d.glob(p))

        if not candidates:
            return None

        candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
        return candidates[0]


class TelegramSignalForwarder:
    def __init__(
        self,
        *,
        telegram_settings: TelegramSettings,
        client: TelegramClient | None = None,
        formatter: TelegramSignalFormatter | None = None,
        risk: RiskManager | None = None,
        attachments: AttachmentProvider | None = None,
        notifications: NotificationHub | None = None,
    ):
        self._settings = telegram_settings
        self._client = client or TelegramClient()
        self._formatter = formatter or TelegramSignalFormatter()
        self._risk = risk
        self._attachments = attachments
        self._notifications = notifications

    def should_forward(self, signal: Signal) -> bool:
        fwd = self._settings.forwarder

        if not self._settings.enabled:
            return False
        if self._settings.credentials is None:
            return False
        if self._risk is not None and self._risk.is_locked_out():
            return False

        if signal.confidence < fwd.minimum_confidence:
            return False
        if signal.is_manual and not fwd.forward_manual_signals:
            return False
        if (not signal.is_manual) and not fwd.forward_automated_signals:
            return False

        return True

    def forward(self, signal: Signal) -> bool:
        if not self.should_forward(signal):
            return False

        creds = self._settings.credentials
        assert creds is not None

        api_creds = TelegramApiCredentials(bot_token=creds.bot_token, chat_id=creds.chat_id)
        msg = self._formatter.format_signal(signal)

        try:
            if self._settings.forwarder.attach_latest_screenshot and self._attachments is not None:
                shot = self._attachments.latest_screenshot()
                if shot is not None:
                    self._client.send_photo(api_creds, shot, caption=msg)
                    self._notify_forwarded(signal, attached=True)
                    return True

            self._client.send_message(api_creds, msg)
            self._notify_forwarded(signal, attached=False)
            return True
        except TelegramApiError as e:
            if self._notifications is not None:
                self._notifications.on_error("Telegram error", f"Send failed: {e}", critical=True)
            return False

    def _notify_forwarded(self, signal: Signal, *, attached: bool) -> None:
        if self._notifications is None:
            return
        detail = f"{signal.symbol} {signal.side.value} ({'manual' if signal.is_manual else 'auto'})"
        if attached:
            detail += " + screenshot"
        self._notifications.on_signal_forwarded(detail)
