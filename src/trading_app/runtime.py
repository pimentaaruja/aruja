from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from trading_app.notifications.hub import NotificationHub, NotificationSettings
from trading_app.notifications.news import NewsCountdownScheduler
from trading_app.risk.risk_manager import RiskLimits, RiskManager
from trading_app.settings.store import SettingsStore
from trading_app.telegram.forwarder import LatestFileAttachmentProvider, TelegramSignalForwarder


@dataclass
class TradingAppRuntime:
    store: SettingsStore
    risk: RiskManager
    notifications: NotificationHub
    telegram_forwarder: TelegramSignalForwarder
    news: NewsCountdownScheduler

    @staticmethod
    def create(
        *,
        daily_loss_limit: float = 250.0,
        weekly_loss_limit: float = 750.0,
        screenshot_dirs: tuple[Path, ...] = (),
        notification_settings: NotificationSettings | None = None,
    ) -> "TradingAppRuntime":
        store = SettingsStore()
        telegram_settings = store.load_telegram_settings()

        risk = RiskManager(RiskLimits(daily_loss_limit=daily_loss_limit, weekly_loss_limit=weekly_loss_limit))
        notifications = NotificationHub(settings=notification_settings)
        risk.register_listener(notifications.on_risk_event)

        attachments = LatestFileAttachmentProvider(screenshot_dirs) if screenshot_dirs else None
        telegram_forwarder = TelegramSignalForwarder(
            telegram_settings=telegram_settings,
            risk=risk,
            attachments=attachments,
            notifications=notifications,
        )

        news = NewsCountdownScheduler(lambda alert: notifications.on_news_countdown(alert.event_name, int(alert.remaining.total_seconds() // 60)))

        return TradingAppRuntime(
            store=store,
            risk=risk,
            notifications=notifications,
            telegram_forwarder=telegram_forwarder,
            news=news,
        )
