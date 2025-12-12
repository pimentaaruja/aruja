from __future__ import annotations

import threading
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Callable


@dataclass(frozen=True)
class NewsCountdownAlert:
    event_name: str
    event_time_utc: datetime
    remaining: timedelta


class NewsCountdownScheduler:
    def __init__(self, callback: Callable[[NewsCountdownAlert], None]):
        self._callback = callback
        self._timers: list[threading.Timer] = []

    def schedule(
        self,
        event_name: str,
        event_time_utc: datetime,
        *,
        countdowns: tuple[timedelta, ...] = (
            timedelta(minutes=15),
            timedelta(minutes=5),
            timedelta(minutes=1),
        ),
    ) -> None:
        if event_time_utc.tzinfo is None:
            event_time_utc = event_time_utc.replace(tzinfo=timezone.utc)

        now = datetime.now(tz=timezone.utc)
        for offset in countdowns:
            trigger_at = event_time_utc - offset
            delay = (trigger_at - now).total_seconds()
            if delay <= 0:
                continue

            alert = NewsCountdownAlert(event_name=event_name, event_time_utc=event_time_utc, remaining=offset)
            t = threading.Timer(delay, self._callback, args=(alert,))
            t.daemon = True
            t.start()
            self._timers.append(t)

    def cancel_all(self) -> None:
        for t in self._timers:
            t.cancel()
        self._timers.clear()
