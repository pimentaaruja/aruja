from __future__ import annotations

import base64
import os
from dataclasses import dataclass
from typing import Protocol

from . import dpapi


class SecretProtector(Protocol):
    def protect_to_b64(self, plaintext: str) -> str: ...

    def unprotect_from_b64(self, b64_ciphertext: str) -> str: ...


@dataclass(frozen=True)
class DpapiSecretProtector:
    entropy: bytes | None = None

    def protect_to_b64(self, plaintext: str) -> str:
        return dpapi.DpapiProtectedString.from_plaintext(plaintext, entropy=self.entropy).b64

    def unprotect_from_b64(self, b64_ciphertext: str) -> str:
        return dpapi.DpapiProtectedString(b64_ciphertext).to_plaintext(entropy=self.entropy)


@dataclass(frozen=True)
class InsecureSecretProtector:
    """Fallback protector for non-Windows environments.

    This is *not* secure; it exists so the rest of the stack can run in
    development/CI on non-Windows hosts.
    """

    def protect_to_b64(self, plaintext: str) -> str:
        return base64.b64encode(plaintext.encode("utf-8")).decode("ascii")

    def unprotect_from_b64(self, b64_ciphertext: str) -> str:
        return base64.b64decode(b64_ciphertext.encode("ascii")).decode("utf-8")


def default_secret_protector() -> SecretProtector:
    if os.name == "nt":
        return DpapiSecretProtector(entropy=b"TradingApp.Telegram.Settings")
    return InsecureSecretProtector()
