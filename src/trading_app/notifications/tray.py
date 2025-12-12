from __future__ import annotations

from dataclasses import dataclass


class TrayIconService:
    def set_tooltip(self, text: str) -> None:
        raise NotImplementedError

    def set_locked_out(self, locked_out: bool) -> None:
        raise NotImplementedError


class NoOpTrayIconService(TrayIconService):
    def set_tooltip(self, text: str) -> None:
        _ = text

    def set_locked_out(self, locked_out: bool) -> None:
        _ = locked_out


@dataclass
class OptionalPyStrayTrayIconService(TrayIconService):
    """Optional system tray integration.

    If `pystray` is available it will be used; otherwise this degrades to no-op.
    """

    tooltip: str = "TradingApp"
    locked_out: bool = False

    def __post_init__(self) -> None:
        try:
            import pystray  # type: ignore
            from PIL import Image  # type: ignore
        except Exception:
            self._impl = NoOpTrayIconService()
            return

        # Minimal tray icon bootstrap; callers can still use set_tooltip/set_locked_out.
        self._pystray = pystray
        self._Image = Image
        self._impl = None
        self._icon = None

    def _ensure_icon(self) -> None:
        if self._impl is not None:
            return
        if self._icon is not None:
            return

        image = self._Image.new("RGB", (64, 64), color=(212, 175, 55))  # gold-ish
        self._icon = self._pystray.Icon("TradingApp", image, self.tooltip)
        self._icon.run_detached()

    def set_tooltip(self, text: str) -> None:
        if self._impl is not None:
            self._impl.set_tooltip(text)
            return

        self.tooltip = text
        self._ensure_icon()
        if self._icon is not None:
            self._icon.title = text

    def set_locked_out(self, locked_out: bool) -> None:
        if self._impl is not None:
            self._impl.set_locked_out(locked_out)
            return

        self.locked_out = locked_out
        self._ensure_icon()
        if self._icon is not None:
            # change icon color to red when locked out
            color = (200, 40, 40) if locked_out else (212, 175, 55)
            self._icon.icon = self._Image.new("RGB", (64, 64), color=color)
