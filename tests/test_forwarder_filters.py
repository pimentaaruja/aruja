import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from trading_app.models import Signal, SignalSide, TakeProfitLevels
from trading_app.risk.risk_manager import RiskLimits, RiskManager
from trading_app.settings.telegram_settings import TelegramCredentials, TelegramForwarderSettings, TelegramSettings
from trading_app.telegram.forwarder import TelegramSignalForwarder


class TestForwarderFilters(unittest.TestCase):
    def test_respects_confidence_and_manual_auto_flags(self):
        settings = TelegramSettings(
            enabled=True,
            credentials=TelegramCredentials(bot_token="123:AAAAAAAAAAAAAAAAAAAA", chat_id="123"),
            forwarder=TelegramForwarderSettings(
                minimum_confidence=0.6,
                forward_manual_signals=False,
                forward_automated_signals=True,
                attach_latest_screenshot=False,
            ),
        )

        fwd = TelegramSignalForwarder(telegram_settings=settings)

        auto_signal = Signal(
            symbol="XAUUSD",
            side=SignalSide.SELL,
            entry=2000,
            stop_loss=2010,
            take_profits=TakeProfitLevels(tp1=1990),
            confluence_count=2,
            confidence=0.7,
            is_manual=False,
            created_at_utc=datetime.now(tz=timezone.utc),
        )
        manual_signal = Signal(
            symbol="XAUUSD",
            side=SignalSide.SELL,
            entry=2000,
            stop_loss=2010,
            take_profits=TakeProfitLevels(tp1=1990),
            confluence_count=2,
            confidence=0.7,
            is_manual=True,
            created_at_utc=datetime.now(tz=timezone.utc),
        )
        low_conf = Signal(
            symbol="XAUUSD",
            side=SignalSide.SELL,
            entry=2000,
            stop_loss=2010,
            take_profits=TakeProfitLevels(tp1=1990),
            confluence_count=2,
            confidence=0.5,
            is_manual=False,
            created_at_utc=datetime.now(tz=timezone.utc),
        )

        self.assertTrue(fwd.should_forward(auto_signal))
        self.assertFalse(fwd.should_forward(manual_signal))
        self.assertFalse(fwd.should_forward(low_conf))

    def test_respects_risk_lockout(self):
        risk = RiskManager(RiskLimits(daily_loss_limit=100, weekly_loss_limit=100))
        risk.record_trade(-150)

        settings = TelegramSettings(
            enabled=True,
            credentials=TelegramCredentials(bot_token="123:AAAAAAAAAAAAAAAAAAAA", chat_id="123"),
            forwarder=TelegramForwarderSettings(minimum_confidence=0.0),
        )
        fwd = TelegramSignalForwarder(telegram_settings=settings, risk=risk)

        signal = Signal(
            symbol="BTCUSD",
            side=SignalSide.BUY,
            entry=100,
            stop_loss=90,
            take_profits=TakeProfitLevels(tp1=120),
            confluence_count=1,
            confidence=1.0,
            is_manual=False,
            created_at_utc=datetime.now(tz=timezone.utc),
        )

        self.assertFalse(fwd.should_forward(signal))


if __name__ == "__main__":
    unittest.main()
