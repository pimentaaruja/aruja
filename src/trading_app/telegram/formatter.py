from __future__ import annotations

from dataclasses import dataclass
from datetime import timezone

from trading_app.models import Signal


@dataclass(frozen=True)
class TelegramSignalFormatter:
    price_decimals: int = 2

    def format_signal(self, signal: Signal) -> str:
        signal.validate()

        tps = list(signal.tp_values())
        rr = signal.best_rr()
        mode = "MANUAL" if signal.is_manual else "AUTO"

        lines: list[str] = [
            f"{signal.symbol} {signal.side.value} ({mode})",
            f"Entry: {self._fmt_price(signal.entry)}",
            f"SL: {self._fmt_price(signal.stop_loss)}",
        ]

        for idx, tp in enumerate(tps, start=1):
            lines.append(f"TP{idx}: {self._fmt_price(tp)}")

        lines.extend(
            [
                f"R:R (best): 1:{rr:.2f}",
                f"Confluence: {signal.confluence_count}",
                f"Confidence: {signal.confidence * 100:.0f}%",
            ]
        )

        if signal.comment:
            lines.append(f"Note: {signal.comment}")

        ts = signal.created_at_utc.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%SZ")
        lines.append(f"Time (UTC): {ts}")

        return "\n".join(lines)

    def _fmt_price(self, value: float) -> str:
        return f"{value:.{self.price_decimals}f}".rstrip("0").rstrip(".")
