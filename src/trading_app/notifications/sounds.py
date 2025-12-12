from __future__ import annotations

import os
import sys
import time
from dataclasses import dataclass
from enum import Enum


class SoundPack(str, Enum):
    SUBTLE = "SUBTLE"
    CLASSIC = "CLASSIC"
    TRADING = "TRADING"


class SoundCue(str, Enum):
    SIGNAL = "SIGNAL"
    NEWS_COUNTDOWN = "NEWS_COUNTDOWN"
    LOSS_LIMIT = "LOSS_LIMIT"
    TAKE_PROFIT_1 = "TAKE_PROFIT_1"
    TAKE_PROFIT_2 = "TAKE_PROFIT_2"
    TAKE_PROFIT_3 = "TAKE_PROFIT_3"
    STOP_LOSS = "STOP_LOSS"


@dataclass
class SoundSettings:
    enabled: bool = True
    pack: SoundPack = SoundPack.TRADING


class SoundPlayer:
    def __init__(self, settings: SoundSettings | None = None):
        self._settings = settings or SoundSettings()

    def play(self, cue: SoundCue) -> None:
        if not self._settings.enabled:
            return

        if os.name == "nt":
            self._play_windows(cue)
        else:
            self._play_fallback(cue)

    def _play_windows(self, cue: SoundCue) -> None:  # pragma: no cover
        import winsound

        seq = self._sequence(cue)
        for freq, dur_ms in seq:
            winsound.Beep(freq, dur_ms)
            time.sleep(0.02)

    def _play_fallback(self, cue: SoundCue) -> None:
        # Best-effort cross-platform cue.
        _ = cue
        sys.stdout.write("\a")
        sys.stdout.flush()

    def _sequence(self, cue: SoundCue) -> list[tuple[int, int]]:
        # Frequency/duration pairs. These are intentionally distinct.
        if cue == SoundCue.SIGNAL:
            return [(880, 80), (1320, 80)]
        if cue == SoundCue.NEWS_COUNTDOWN:
            return [(660, 60), (660, 60), (660, 60)]
        if cue == SoundCue.LOSS_LIMIT:
            return [(220, 180), (196, 180), (174, 180)]
        if cue == SoundCue.TAKE_PROFIT_1:
            return [(880, 80), (988, 80)]
        if cue == SoundCue.TAKE_PROFIT_2:
            return [(988, 90), (1174, 90), (1318, 90)]
        if cue == SoundCue.TAKE_PROFIT_3:
            return [(1174, 110), (1567, 110), (2093, 160)]
        if cue == SoundCue.STOP_LOSS:
            return [(220, 140), (196, 140)]
        return [(800, 80)]
