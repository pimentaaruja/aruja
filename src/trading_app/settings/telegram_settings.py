from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class TelegramCredentials:
    bot_token: str
    chat_id: str


@dataclass(frozen=True)
class TelegramForwarderSettings:
    minimum_confidence: float = 0.0
    forward_manual_signals: bool = True
    forward_automated_signals: bool = True
    attach_latest_screenshot: bool = False


@dataclass(frozen=True)
class TelegramSettings:
    enabled: bool
    credentials: TelegramCredentials | None
    forwarder: TelegramForwarderSettings = TelegramForwarderSettings()
