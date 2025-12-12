from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone

from trading_app.risk.risk_manager import RiskEvent, RiskEventType

from .confetti import ConfettiService, NoOpConfettiService
from .haptics import HapticsService, NoOpHapticsService
from .quiet_hours import QuietHoursSchedule
from .sounds import SoundCue, SoundPlayer, SoundSettings
from .toast import StdoutToastNotifier, ToastNotifier, ToastRequest, ToastSound, WindowsPowerShellToastNotifier
from .tray import NoOpTrayIconService, TrayIconService


@dataclass
class NotificationSettings:
    mute_all: bool = False
    quiet_hours: QuietHoursSchedule = field(default_factory=QuietHoursSchedule)
    toast_enabled: bool = True
    sound: SoundSettings = field(default_factory=SoundSettings)


class NotificationHub:
    def __init__(
        self,
        *,
        settings: NotificationSettings | None = None,
        toast: ToastNotifier | None = None,
        sounds: SoundPlayer | None = None,
        haptics: HapticsService | None = None,
        confetti: ConfettiService | None = None,
        tray: TrayIconService | None = None,
    ):
        self._settings = settings or NotificationSettings()
        self._toast = toast or (WindowsPowerShellToastNotifier() if self._settings.toast_enabled else StdoutToastNotifier())
        self._sounds = sounds or SoundPlayer(self._settings.sound)
        self._haptics = haptics or NoOpHapticsService()
        self._confetti = confetti or NoOpConfettiService()
        self._tray = tray or NoOpTrayIconService()

    def _now_utc(self) -> datetime:
        return datetime.now(tz=timezone.utc)

    def _is_quiet(self) -> bool:
        now_local = datetime.now().astimezone()  # local
        return self._settings.quiet_hours.is_quiet(now_local)

    def _should_suppress(self, *, critical: bool = False) -> bool:
        if self._settings.mute_all:
            return True
        if critical:
            return False
        return self._is_quiet()

    def update_tray_status(self, *, locked_out: bool, tooltip: str) -> None:
        self._tray.set_locked_out(locked_out)
        self._tray.set_tooltip(tooltip)

    def on_error(self, title: str, body: str, *, critical: bool = False) -> None:
        if self._should_suppress(critical=critical):
            return

        quiet = self._is_quiet()
        sound = ToastSound.IMPORTANT if critical else ToastSound.DEFAULT
        self._toast.show(ToastRequest(title=title, body=body, sound=sound, silent=quiet))
        if quiet:
            return

        if critical:
            self._sounds.play(SoundCue.LOSS_LIMIT)
            self._haptics.pulse(SoundCue.LOSS_LIMIT)

    def on_signal_forwarded(self, summary: str) -> None:
        if self._should_suppress():
            return
        self._toast.show(ToastRequest(title="Signal forwarded", body=summary, sound=ToastSound.DEFAULT))
        self._sounds.play(SoundCue.SIGNAL)
        self._haptics.pulse(SoundCue.SIGNAL)

    def on_take_profit(self, tp_level: int, summary: str) -> None:
        cue = {1: SoundCue.TAKE_PROFIT_1, 2: SoundCue.TAKE_PROFIT_2, 3: SoundCue.TAKE_PROFIT_3}.get(tp_level, SoundCue.TAKE_PROFIT_1)
        if self._should_suppress():
            return

        self._toast.show(ToastRequest(title=f"TP{tp_level} hit", body=summary, sound=ToastSound.REMINDER))
        self._sounds.play(cue)
        self._haptics.pulse(cue)

        if tp_level == 3:
            self._confetti.trigger_tp3()

    def on_stop_loss(self, summary: str) -> None:
        if self._should_suppress(critical=True):
            return

        quiet = self._is_quiet()
        self._toast.show(
            ToastRequest(title="Stop-loss hit", body=summary, sound=ToastSound.IMPORTANT, silent=quiet)
        )
        if quiet:
            return

        self._sounds.play(SoundCue.STOP_LOSS)
        self._haptics.pulse(SoundCue.STOP_LOSS)

    def on_news_countdown(self, event_name: str, remaining_min: int) -> None:
        if self._should_suppress():
            return
        self._toast.show(
            ToastRequest(
                title="News countdown",
                body=f"{event_name} in {remaining_min}m",
                sound=ToastSound.REMINDER,
            )
        )
        self._sounds.play(SoundCue.NEWS_COUNTDOWN)

    def on_risk_event(self, event: RiskEvent) -> None:
        locked_out = event.state.is_locked_out
        if event.type == RiskEventType.LIMITS_RESET:
            self.update_tray_status(locked_out=locked_out, tooltip="TradingApp: risk limits reset")
            return

        title = "Risk lockout"
        body = {
            RiskEventType.DAILY_LIMIT_BREACHED: "Daily loss limit breached. Signal lockout enabled.",
            RiskEventType.WEEKLY_LIMIT_BREACHED: "Weekly loss limit breached. Signal lockout enabled.",
        }.get(event.type, "Risk limit breached.")

        self.update_tray_status(locked_out=locked_out, tooltip=f"TradingApp: {body}")

        if self._should_suppress(critical=True):
            return

        quiet = self._is_quiet()
        self._toast.show(ToastRequest(title=title, body=body, sound=ToastSound.IMPORTANT, silent=quiet))
        if quiet:
            return

        self._sounds.play(SoundCue.LOSS_LIMIT)
        self._haptics.pulse(SoundCue.LOSS_LIMIT)
