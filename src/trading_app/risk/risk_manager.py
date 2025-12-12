from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timezone
from enum import Enum
from typing import Callable


class RiskEventType(str, Enum):
    DAILY_LIMIT_BREACHED = "DAILY_LIMIT_BREACHED"
    WEEKLY_LIMIT_BREACHED = "WEEKLY_LIMIT_BREACHED"
    LIMITS_RESET = "LIMITS_RESET"


@dataclass(frozen=True)
class RiskLimits:
    daily_loss_limit: float
    weekly_loss_limit: float


@dataclass(frozen=True)
class RiskState:
    daily_pnl: float
    weekly_pnl: float
    is_locked_out: bool


@dataclass(frozen=True)
class RiskEvent:
    type: RiskEventType
    state: RiskState


def _week_start(d: date) -> date:
    # Monday-based week
    return d.fromordinal(d.toordinal() - d.weekday())


class RiskManager:
    def __init__(self, limits: RiskLimits):
        self._limits = limits
        self._day = date.today()
        self._week = _week_start(self._day)
        self._daily_pnl = 0.0
        self._weekly_pnl = 0.0
        self._listeners: list[Callable[[RiskEvent], None]] = []

    @property
    def limits(self) -> RiskLimits:
        return self._limits

    def register_listener(self, listener: Callable[[RiskEvent], None]) -> None:
        self._listeners.append(listener)

    def state(self) -> RiskState:
        return RiskState(
            daily_pnl=self._daily_pnl,
            weekly_pnl=self._weekly_pnl,
            is_locked_out=self.is_locked_out(),
        )

    def is_locked_out(self) -> bool:
        return (self._daily_pnl <= -abs(self._limits.daily_loss_limit)) or (
            self._weekly_pnl <= -abs(self._limits.weekly_loss_limit)
        )

    def record_trade(self, pnl: float, *, at_utc: datetime | None = None) -> None:
        at_utc = at_utc or datetime.now(tz=timezone.utc)
        d = at_utc.date()

        changed = False
        if d != self._day:
            self._day = d
            self._daily_pnl = 0.0
            changed = True

        week = _week_start(d)
        if week != self._week:
            self._week = week
            self._weekly_pnl = 0.0
            changed = True

        if changed:
            self._emit(RiskEvent(RiskEventType.LIMITS_RESET, self.state()))

        was_locked = self.is_locked_out()
        self._daily_pnl += pnl
        self._weekly_pnl += pnl
        now_locked = self.is_locked_out()

        if not was_locked and now_locked:
            if self._daily_pnl <= -abs(self._limits.daily_loss_limit):
                self._emit(RiskEvent(RiskEventType.DAILY_LIMIT_BREACHED, self.state()))
            if self._weekly_pnl <= -abs(self._limits.weekly_loss_limit):
                self._emit(RiskEvent(RiskEventType.WEEKLY_LIMIT_BREACHED, self.state()))

    def _emit(self, event: RiskEvent) -> None:
        for listener in list(self._listeners):
            listener(event)
