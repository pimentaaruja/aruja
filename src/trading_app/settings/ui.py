from __future__ import annotations

import threading
import tkinter as tk
from tkinter import messagebox

from trading_app.settings.telegram_settings import TelegramCredentials, TelegramForwarderSettings, TelegramSettings
from trading_app.telegram.client import TelegramApiCredentials, TelegramApiError, TelegramClient

from .store import SettingsStore
from .validation import validate_bot_token, validate_chat_id


class TelegramSettingsPanel:
    def __init__(self, store: SettingsStore | None = None):
        self._store = store or SettingsStore()
        self._client = TelegramClient()

        self._root = tk.Tk()
        self._root.title("Telegram Settings")
        self._root.geometry("520x320")

        self._enabled = tk.BooleanVar(value=False)
        self._bot_token = tk.StringVar(value="")
        self._chat_id = tk.StringVar(value="")

        self._min_conf = tk.DoubleVar(value=0.0)
        self._fwd_manual = tk.BooleanVar(value=True)
        self._fwd_auto = tk.BooleanVar(value=True)
        self._attach_shot = tk.BooleanVar(value=False)

        self._bot_err = tk.StringVar(value="")
        self._chat_err = tk.StringVar(value="")

        self._build()
        self._load()
        self._wire_validation()

    def run(self) -> None:
        self._root.mainloop()

    def _build(self) -> None:
        pad = {"padx": 12, "pady": 6}

        tk.Checkbutton(self._root, text="Enable Telegram", variable=self._enabled).grid(
            row=0, column=0, columnspan=2, sticky="w", **pad
        )

        tk.Label(self._root, text="Bot token").grid(row=1, column=0, sticky="w", **pad)
        tk.Entry(self._root, textvariable=self._bot_token, width=52).grid(row=1, column=1, sticky="w", **pad)
        tk.Label(self._root, textvariable=self._bot_err, fg="#b00020").grid(row=2, column=1, sticky="w", **pad)

        tk.Label(self._root, text="Chat ID").grid(row=3, column=0, sticky="w", **pad)
        tk.Entry(self._root, textvariable=self._chat_id, width=52).grid(row=3, column=1, sticky="w", **pad)
        tk.Label(self._root, textvariable=self._chat_err, fg="#b00020").grid(row=4, column=1, sticky="w", **pad)

        tk.Label(self._root, text="Minimum confidence (0.0 - 1.0)").grid(row=5, column=0, sticky="w", **pad)
        tk.Scale(
            self._root,
            variable=self._min_conf,
            from_=0.0,
            to=1.0,
            resolution=0.05,
            orient="horizontal",
            length=260,
        ).grid(row=5, column=1, sticky="w", **pad)

        tk.Checkbutton(self._root, text="Forward manual signals", variable=self._fwd_manual).grid(
            row=6, column=1, sticky="w", **pad
        )
        tk.Checkbutton(self._root, text="Forward automated signals", variable=self._fwd_auto).grid(
            row=7, column=1, sticky="w", **pad
        )
        tk.Checkbutton(self._root, text="Attach latest screenshot", variable=self._attach_shot).grid(
            row=8, column=1, sticky="w", **pad
        )

        btns = tk.Frame(self._root)
        btns.grid(row=9, column=0, columnspan=2, sticky="e", padx=12, pady=12)

        self._save_btn = tk.Button(btns, text="Save", command=self._on_save)
        self._save_btn.pack(side="right", padx=6)

        self._test_btn = tk.Button(btns, text="Send test message", command=self._on_test)
        self._test_btn.pack(side="right", padx=6)

    def _load(self) -> None:
        settings = self._store.load_telegram_settings()
        self._enabled.set(settings.enabled)
        if settings.credentials:
            self._bot_token.set(settings.credentials.bot_token)
            self._chat_id.set(settings.credentials.chat_id)

        self._min_conf.set(settings.forwarder.minimum_confidence)
        self._fwd_manual.set(settings.forwarder.forward_manual_signals)
        self._fwd_auto.set(settings.forwarder.forward_automated_signals)
        self._attach_shot.set(settings.forwarder.attach_latest_screenshot)

        self._validate()

    def _wire_validation(self) -> None:
        self._bot_token.trace_add("write", lambda *_: self._validate())
        self._chat_id.trace_add("write", lambda *_: self._validate())
        self._enabled.trace_add("write", lambda *_: self._validate())

    def _validate(self) -> None:
        if not self._enabled.get():
            self._bot_err.set("")
            self._chat_err.set("")
            self._save_btn.configure(state="normal")
            self._test_btn.configure(state="disabled")
            return

        bot_err = validate_bot_token(self._bot_token.get())
        chat_err = validate_chat_id(self._chat_id.get())
        self._bot_err.set(bot_err or "")
        self._chat_err.set(chat_err or "")

        ok = bot_err is None and chat_err is None
        self._save_btn.configure(state=("normal" if ok else "disabled"))
        self._test_btn.configure(state=("normal" if ok else "disabled"))

    def _current_settings(self) -> TelegramSettings:
        creds = TelegramCredentials(bot_token=self._bot_token.get().strip(), chat_id=self._chat_id.get().strip())
        fwd = TelegramForwarderSettings(
            minimum_confidence=float(self._min_conf.get()),
            forward_manual_signals=bool(self._fwd_manual.get()),
            forward_automated_signals=bool(self._fwd_auto.get()),
            attach_latest_screenshot=bool(self._attach_shot.get()),
        )
        return TelegramSettings(enabled=bool(self._enabled.get()), credentials=creds, forwarder=fwd)

    def _on_save(self) -> None:
        self._validate()
        if self._save_btn["state"] != "normal":
            return

        settings = self._current_settings()
        self._store.save_telegram_settings(settings)
        messagebox.showinfo("Telegram", f"Saved. (Settings path: {self._store.path})")

    def _on_test(self) -> None:
        self._validate()
        if self._test_btn["state"] != "normal":
            return

        settings = self._current_settings()
        creds = settings.credentials
        assert creds is not None

        api_creds = TelegramApiCredentials(bot_token=creds.bot_token, chat_id=creds.chat_id)

        def worker() -> None:
            try:
                self._client.send_message(api_creds, "TradingApp test message")
            except TelegramApiError as e:
                self._root.after(0, lambda: messagebox.showerror("Telegram", f"Test failed: {e}"))
                return

            self._root.after(0, lambda: messagebox.showinfo("Telegram", "Test message sent."))

        threading.Thread(target=worker, daemon=True).start()
