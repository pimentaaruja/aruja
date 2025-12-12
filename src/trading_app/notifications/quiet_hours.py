from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, time


@dataclass(frozen=True)
class QuietHoursWindow:
    start: time
    end: time
    days: frozenset[int]  # datetime.weekday(): Monday=0 ... Sunday=6

    def contains(self, dt: datetime) -> bool:
        if dt.weekday() not in self.days:
            return False

        t = dt.time()
        if self.start == self.end:
            return True

        if self.start < self.end:
            return self.start <= t < self.end

        # Cross-midnight window, e.g. 22:00 -> 07:00
        return t >= self.start or t < self.end


@dataclass(frozen=True)
class QuietHoursSchedule:
    windows: tuple[QuietHoursWindow, ...] = ()

    def is_quiet(self, dt: datetime) -> bool:
        return any(w.contains(dt) for w in self.windows)
