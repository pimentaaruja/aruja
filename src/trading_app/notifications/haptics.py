from __future__ import annotations

import ctypes
import os
import threading
from dataclasses import dataclass

from .sounds import SoundCue


class HapticsService:
    def pulse(self, cue: SoundCue) -> None:
        raise NotImplementedError


class NoOpHapticsService(HapticsService):
    def pulse(self, cue: SoundCue) -> None:
        _ = cue
        return


if os.name == "nt":

    class _XINPUT_VIBRATION(ctypes.Structure):
        _fields_ = [("wLeftMotorSpeed", ctypes.c_ushort), ("wRightMotorSpeed", ctypes.c_ushort)]


    def _load_xinput():
        for dll in ("xinput1_4.dll", "xinput1_3.dll", "xinput9_1_0.dll"):
            try:
                return ctypes.windll.LoadLibrary(dll)
            except OSError:
                continue
        return None


    _xinput = _load_xinput()


    @dataclass
    class XInputHapticsService(HapticsService):  # pragma: no cover
        user_index: int = 0

        def pulse(self, cue: SoundCue) -> None:
            if _xinput is None:
                return

            left, right, duration_ms = self._map(cue)
            self._set(left, right)
            threading.Timer(duration_ms / 1000.0, self._set, args=(0, 0)).start()

        def _set(self, left: int, right: int) -> None:
            vib = _XINPUT_VIBRATION(left, right)
            _xinput.XInputSetState(self.user_index, ctypes.byref(vib))

        def _map(self, cue: SoundCue) -> tuple[int, int, int]:
            if cue == SoundCue.TAKE_PROFIT_3:
                return 50000, 50000, 220
            if cue in (SoundCue.TAKE_PROFIT_1, SoundCue.TAKE_PROFIT_2):
                return 35000, 35000, 140
            if cue == SoundCue.STOP_LOSS:
                return 60000, 20000, 220
            if cue == SoundCue.LOSS_LIMIT:
                return 65535, 65535, 350
            return 25000, 25000, 100


else:

    XInputHapticsService = NoOpHapticsService
