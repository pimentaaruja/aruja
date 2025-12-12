from __future__ import annotations

import re

_TOKEN_RE = re.compile(r"^\d+:[A-Za-z0-9_-]{20,}$")


def validate_bot_token(token: str) -> str | None:
    token = (token or "").strip()
    if not token:
        return "Bot token is required"
    if not _TOKEN_RE.match(token):
        return "Bot token format looks invalid"
    return None


def validate_chat_id(chat_id: str) -> str | None:
    chat_id = (chat_id or "").strip()
    if not chat_id:
        return "Chat ID is required"
    try:
        int(chat_id)
    except ValueError:
        return "Chat ID must be an integer"
    return None


def validate_confidence(value: float) -> str | None:
    if not (0.0 <= value <= 1.0):
        return "Confidence must be between 0.0 and 1.0"
    return None
