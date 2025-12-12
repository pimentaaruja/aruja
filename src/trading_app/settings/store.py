from __future__ import annotations

import json
import os
from dataclasses import asdict
from pathlib import Path
from typing import Any

from trading_app.security.secrets import SecretProtector, default_secret_protector

from .telegram_settings import TelegramCredentials, TelegramForwarderSettings, TelegramSettings


def default_app_data_dir(app_name: str = "TradingApp") -> Path:
    if os.name == "nt":
        base = os.environ.get("APPDATA") or str(Path.home() / "AppData" / "Roaming")
        return Path(base) / app_name
    return Path(os.environ.get("XDG_CONFIG_HOME") or (Path.home() / ".config")) / app_name.lower()


class SettingsStore:
    def __init__(self, *, path: Path | None = None, protector: SecretProtector | None = None):
        self._path = path or (default_app_data_dir() / "settings.json")
        self._protector = protector or default_secret_protector()

    @property
    def path(self) -> Path:
        return self._path

    def load(self) -> dict[str, Any]:
        if not self._path.exists():
            return {"version": 1}
        return json.loads(self._path.read_text(encoding="utf-8"))

    def save(self, data: dict[str, Any]) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(data, indent=2, sort_keys=True), encoding="utf-8")

    def load_telegram_settings(self) -> TelegramSettings:
        raw = self.load().get("telegram") or {}
        enabled = bool(raw.get("enabled", False))

        creds = None
        bot_b64 = raw.get("bot_token_b64")
        chat_b64 = raw.get("chat_id_b64")
        if bot_b64 and chat_b64:
            creds = TelegramCredentials(
                bot_token=self._protector.unprotect_from_b64(bot_b64),
                chat_id=self._protector.unprotect_from_b64(chat_b64),
            )

        fwd_raw = raw.get("forwarder") or {}
        forwarder = TelegramForwarderSettings(
            minimum_confidence=float(fwd_raw.get("minimum_confidence", 0.0)),
            forward_manual_signals=bool(fwd_raw.get("forward_manual_signals", True)),
            forward_automated_signals=bool(fwd_raw.get("forward_automated_signals", True)),
            attach_latest_screenshot=bool(fwd_raw.get("attach_latest_screenshot", False)),
        )

        return TelegramSettings(enabled=enabled, credentials=creds, forwarder=forwarder)

    def save_telegram_settings(self, settings: TelegramSettings) -> None:
        data = self.load()

        telegram: dict[str, Any] = {"enabled": bool(settings.enabled)}
        if settings.credentials is not None:
            telegram["bot_token_b64"] = self._protector.protect_to_b64(settings.credentials.bot_token)
            telegram["chat_id_b64"] = self._protector.protect_to_b64(settings.credentials.chat_id)

        telegram["forwarder"] = asdict(settings.forwarder)
        data["telegram"] = telegram
        data.setdefault("version", 1)
        self.save(data)
