import sys
import unittest
from datetime import datetime, time, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from trading_app.notifications.quiet_hours import QuietHoursSchedule, QuietHoursWindow


class TestQuietHoursSchedule(unittest.TestCase):
    def test_cross_midnight_window(self):
        sched = QuietHoursSchedule(
            windows=(
                QuietHoursWindow(start=time(22, 0), end=time(7, 0), days=frozenset(range(7))),
            )
        )

        self.assertTrue(sched.is_quiet(datetime(2025, 1, 1, 23, 0, tzinfo=timezone.utc)))
        self.assertTrue(sched.is_quiet(datetime(2025, 1, 2, 6, 30, tzinfo=timezone.utc)))
        self.assertFalse(sched.is_quiet(datetime(2025, 1, 2, 12, 0, tzinfo=timezone.utc)))


if __name__ == "__main__":
    unittest.main()
