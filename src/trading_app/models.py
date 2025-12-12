from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Iterable, Optional


class SignalSide(str, Enum):
    BUY = "BUY"
    SELL = "SELL"


@dataclass(frozen=True)
class TakeProfitLevels:
    tp1: Optional[float] = None
    tp2: Optional[float] = None
    tp3: Optional[float] = None

    def as_list(self) -> list[float]:
        return [tp for tp in (self.tp1, self.tp2, self.tp3) if tp is not None]


@dataclass(frozen=True)
class Signal:
    symbol: str
    side: SignalSide
    entry: float
    stop_loss: float
    take_profits: TakeProfitLevels
    confluence_count: int
    confidence: float
    is_manual: bool
    created_at_utc: datetime
    comment: str | None = None

    def validate(self) -> None:
        if not self.symbol:
            raise ValueError("symbol is required")
        if self.entry <= 0:
            raise ValueError("entry must be > 0")
        if self.stop_loss <= 0:
            raise ValueError("stop_loss must be > 0")
        if self.entry == self.stop_loss:
            raise ValueError("entry and stop_loss cannot be equal")
        if not (0.0 <= self.confidence <= 1.0):
            raise ValueError("confidence must be in [0.0, 1.0]")
        if self.confluence_count < 0:
            raise ValueError("confluence_count cannot be negative")

    def risk_per_unit(self) -> float:
        return abs(self.entry - self.stop_loss)

    def rr_to(self, target: float) -> float:
        risk = self.risk_per_unit()
        if risk == 0:
            return 0.0
        reward = abs(target - self.entry)
        return reward / risk

    def best_rr(self) -> float:
        tps = self.take_profits.as_list()
        if not tps:
            return 0.0
        return max(self.rr_to(tp) for tp in tps)

    def tp_values(self) -> Iterable[float]:
        return self.take_profits.as_list()
