from __future__ import annotations

import os
import subprocess
from dataclasses import dataclass
from enum import Enum
from xml.sax.saxutils import escape


class ToastSound(str, Enum):
    DEFAULT = "DEFAULT"
    IMPORTANT = "IMPORTANT"
    REMINDER = "REMINDER"


@dataclass(frozen=True)
class ToastRequest:
    title: str
    body: str
    sound: ToastSound = ToastSound.DEFAULT
    silent: bool = False


class ToastNotifier:
    def show(self, req: ToastRequest) -> None:
        raise NotImplementedError


class StdoutToastNotifier(ToastNotifier):
    def show(self, req: ToastRequest) -> None:
        print(f"[TOAST] {req.title}: {req.body}")


class WindowsPowerShellToastNotifier(ToastNotifier):
    """Best-effort Windows Toast implementation without external dependencies.

    Uses PowerShell + WinRT types; on non-Windows this falls back to stdout.
    """

    def __init__(self, *, app_id: str = "TradingApp"):
        self._app_id = app_id

    def show(self, req: ToastRequest) -> None:  # pragma: no cover
        if os.name != "nt":
            StdoutToastNotifier().show(req)
            return

        sound_src = {
            ToastSound.DEFAULT: "ms-winsoundevent:Notification.Default",
            ToastSound.IMPORTANT: "ms-winsoundevent:Notification.Looping.Alarm2",
            ToastSound.REMINDER: "ms-winsoundevent:Notification.Reminder",
        }[req.sound]

        title = escape(req.title)
        body = escape(req.body)

        # "Gold" theme is approximated via copy (toasts have limited theming).
        xml = f"""
<toast>
  <visual>
    <binding template='ToastGeneric'>
      <text>TradingApp • GOLD</text>
      <text>{title}</text>
      <text>{body}</text>
    </binding>
  </visual>
  <audio src='{sound_src}' silent='{str(req.silent).lower()}' />
</toast>
""".strip()

        ps = f"""
[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
$xml.LoadXml(@'{xml}'@)
$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{self._app_id}').Show($toast)
""".strip()

        subprocess.run(
            ["powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", ps],
            check=False,
            capture_output=True,
            text=True,
        )
