from __future__ import annotations

import random
import threading
import time
from dataclasses import dataclass


class ConfettiService:
    def trigger_tp3(self) -> None:
        raise NotImplementedError


class NoOpConfettiService(ConfettiService):
    def trigger_tp3(self) -> None:
        return


@dataclass
class TkinterConfettiService(ConfettiService):
    duration_s: float = 1.8

    def trigger_tp3(self) -> None:  # pragma: no cover
        threading.Thread(target=self._run, daemon=True).start()

    def _run(self) -> None:
        import tkinter as tk

        root = tk.Tk()
        root.title("TP3")
        root.attributes("-topmost", True)
        root.geometry("360x240")
        root.configure(bg="#111")

        canvas = tk.Canvas(root, width=360, height=240, bg="#111", highlightthickness=0)
        canvas.pack(fill="both", expand=True)

        particles: list[tuple[int, int, int]] = []
        colors = ["#D4AF37", "#FFD700", "#FFEC8B", "#FFFFFF", "#FF6B6B"]
        for _ in range(80):
            x = random.randint(0, 360)
            y = random.randint(-240, 0)
            size = random.randint(2, 6)
            color = random.choice(colors)
            item = canvas.create_rectangle(x, y, x + size, y + size, fill=color, outline="")
            speed = random.randint(2, 8)
            particles.append((item, speed, random.choice([-1, 1])))

        start = time.time()
        while time.time() - start < self.duration_s:
            for item, speed, drift in particles:
                canvas.move(item, drift, speed)
            root.update_idletasks()
            root.update()
            time.sleep(0.016)

        root.destroy()
