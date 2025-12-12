from __future__ import annotations

import base64
import ctypes
from ctypes import wintypes
from dataclasses import dataclass


class DpapiError(RuntimeError):
    pass


def _is_windows() -> bool:
    return hasattr(ctypes, "windll") and getattr(ctypes, "windll", None) is not None


if _is_windows():

    class _DATA_BLOB(ctypes.Structure):
        _fields_ = [("cbData", wintypes.DWORD), ("pbData", ctypes.POINTER(ctypes.c_byte))]


    _crypt32 = ctypes.windll.crypt32
    _kernel32 = ctypes.windll.kernel32

    _CRYPTPROTECT_UI_FORBIDDEN = 0x01


    def _blob_from_bytes(data: bytes) -> _DATA_BLOB:
        if not data:
            return _DATA_BLOB(0, None)
        buf = (ctypes.c_byte * len(data)).from_buffer_copy(data)
        return _DATA_BLOB(len(data), ctypes.cast(buf, ctypes.POINTER(ctypes.c_byte)))


    def _bytes_from_blob(blob: _DATA_BLOB) -> bytes:
        if not blob.cbData:
            return b""
        return ctypes.string_at(blob.pbData, blob.cbData)


    def protect(plaintext: bytes, *, entropy: bytes | None = None) -> bytes:
        if plaintext is None:
            raise ValueError("plaintext cannot be None")

        in_blob = _blob_from_bytes(plaintext)
        entropy_blob = _blob_from_bytes(entropy or b"")
        out_blob = _DATA_BLOB()

        res = _crypt32.CryptProtectData(
            ctypes.byref(in_blob),
            None,
            ctypes.byref(entropy_blob) if entropy else None,
            None,
            None,
            _CRYPTPROTECT_UI_FORBIDDEN,
            ctypes.byref(out_blob),
        )
        if not res:
            raise DpapiError(f"CryptProtectData failed (winerr={ctypes.get_last_error()})")

        try:
            return _bytes_from_blob(out_blob)
        finally:
            if out_blob.pbData:
                _kernel32.LocalFree(out_blob.pbData)


    def unprotect(ciphertext: bytes, *, entropy: bytes | None = None) -> bytes:
        if ciphertext is None:
            raise ValueError("ciphertext cannot be None")

        in_blob = _blob_from_bytes(ciphertext)
        entropy_blob = _blob_from_bytes(entropy or b"")
        out_blob = _DATA_BLOB()

        res = _crypt32.CryptUnprotectData(
            ctypes.byref(in_blob),
            None,
            ctypes.byref(entropy_blob) if entropy else None,
            None,
            None,
            _CRYPTPROTECT_UI_FORBIDDEN,
            ctypes.byref(out_blob),
        )
        if not res:
            raise DpapiError(f"CryptUnprotectData failed (winerr={ctypes.get_last_error()})")

        try:
            return _bytes_from_blob(out_blob)
        finally:
            if out_blob.pbData:
                _kernel32.LocalFree(out_blob.pbData)


else:

    def protect(plaintext: bytes, *, entropy: bytes | None = None) -> bytes:  # pragma: no cover
        raise OSError("DPAPI is only available on Windows")


    def unprotect(ciphertext: bytes, *, entropy: bytes | None = None) -> bytes:  # pragma: no cover
        raise OSError("DPAPI is only available on Windows")


@dataclass(frozen=True)
class DpapiProtectedString:
    """Convenience wrapper for storing DPAPI-protected secrets as base64 strings."""

    b64: str

    @staticmethod
    def from_plaintext(plaintext: str, *, entropy: bytes | None = None) -> "DpapiProtectedString":
        raw = protect(plaintext.encode("utf-8"), entropy=entropy)
        return DpapiProtectedString(base64.b64encode(raw).decode("ascii"))

    def to_plaintext(self, *, entropy: bytes | None = None) -> str:
        raw = base64.b64decode(self.b64.encode("ascii"))
        return unprotect(raw, entropy=entropy).decode("utf-8")
