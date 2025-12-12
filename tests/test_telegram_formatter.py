import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from trading_app.models import Signal, SignalSide, TakeProfitLevels
from trading_app.telegram.formatter import TelegramSignalFormatter


class TestTelegramSignalFormatter(unittest.TestCase):
    def test_formats_required_fields(self):
        signal = Signal(
            symbol="EURUSD",
            side=SignalSide.BUY,
            entry=1.1000,
            stop_loss=1.0950,
            take_profits=TakeProfitLevels(tp1=1.1050, tp2=1.1100, tp3=1.1200),
            confluence_count=4,
            confidence=0.72,
            is_manual=False,
            created_at_utc=datetime(2025, 1, 1, 12, 0, tzinfo=timezone.utc),
            comment="Breakout + retest",
        )

        text = TelegramSignalFormatter(price_decimals=5).format_signal(signal)

        self.assertIn("EURUSD BUY", text)
        self.assertIn("Entry:", text)
        self.assertIn("SL:", text)
        self.assertIn("TP1:", text)
        self.assertIn("TP2:", text)
        self.assertIn("TP3:", text)
        self.assertIn("R:R", text)
        self.assertIn("Confluence: 4", text)
        self.assertIn("Confidence: 72%", text)
        self.assertIn("Note: Breakout + retest", text)


if __name__ == "__main__":
    unittest.main()
