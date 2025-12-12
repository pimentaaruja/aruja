from __future__ import annotations

import json
import mimetypes
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class TelegramApiError(RuntimeError):
    pass


@dataclass(frozen=True)
class TelegramApiCredentials:
    bot_token: str
    chat_id: str


class TelegramClient:
    def __init__(self, *, base_url: str = "https://api.telegram.org"):
        self._base_url = base_url.rstrip("/")

    def _url(self, token: str, method: str) -> str:
        return f"{self._base_url}/bot{token}/{method}"

    def send_message(
        self, creds: TelegramApiCredentials, text: str, *, parse_mode: str | None = None
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {"chat_id": creds.chat_id, "text": text}
        if parse_mode:
            payload["parse_mode"] = parse_mode

        req = Request(
            self._url(creds.bot_token, "sendMessage"),
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        return self._execute(req)

    def send_photo(
        self,
        creds: TelegramApiCredentials,
        photo_path: str | Path,
        *,
        caption: str | None = None,
        parse_mode: str | None = None,
    ) -> dict[str, Any]:
        photo_path = Path(photo_path)
        if not photo_path.exists():
            raise FileNotFoundError(str(photo_path))

        boundary = f"----tradingapp-{uuid.uuid4().hex}"
        parts: list[bytes] = []

        def add_field(name: str, value: str) -> None:
            parts.append(f"--{boundary}\r\n".encode())
            parts.append(f"Content-Disposition: form-data; name=\"{name}\"\r\n\r\n".encode())
            parts.append(value.encode("utf-8"))
            parts.append(b"\r\n")

        add_field("chat_id", creds.chat_id)
        if caption:
            add_field("caption", caption)
        if parse_mode:
            add_field("parse_mode", parse_mode)

        mime, _ = mimetypes.guess_type(photo_path.name)
        mime = mime or "application/octet-stream"
        file_bytes = photo_path.read_bytes()

        parts.append(f"--{boundary}\r\n".encode())
        parts.append(
            f"Content-Disposition: form-data; name=\"photo\"; filename=\"{photo_path.name}\"\r\n".encode()
        )
        parts.append(f"Content-Type: {mime}\r\n\r\n".encode())
        parts.append(file_bytes)
        parts.append(b"\r\n")
        parts.append(f"--{boundary}--\r\n".encode())

        body = b"".join(parts)
        req = Request(
            self._url(creds.bot_token, "sendPhoto"),
            data=body,
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
            method="POST",
        )
        return self._execute(req)

    def _execute(self, req: Request) -> dict[str, Any]:
        try:
            with urlopen(req, timeout=15) as resp:
                raw = resp.read().decode("utf-8")
        except HTTPError as e:
            raw = e.read().decode("utf-8", errors="replace")
            raise TelegramApiError(f"HTTP {e.code}: {raw}") from e
        except URLError as e:
            raise TelegramApiError(f"Network error: {e}") from e

        try:
            data = json.loads(raw)
        except json.JSONDecodeError as e:
            raise TelegramApiError(f"Invalid JSON response: {raw}") from e

        if not data.get("ok", False):
            raise TelegramApiError(str(data))
        return data
