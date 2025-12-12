import { create } from 'zustand';

interface TickerState {
  bid: number;
  ask: number;
  serverTime: string;
  updateTicker: (bid: number, ask: number) => void;
  updateTime: () => void;
}

export const useTickerStore = create<TickerState>((set) => ({
  bid: 2024.50,
  ask: 2024.80,
  serverTime: new Date().toUTCString(),
  updateTicker: (bid, ask) => set({ bid, ask }),
  updateTime: () => set({ serverTime: new Date().toUTCString() }),
}));

// Simulate live ticker
setInterval(() => {
  const base = 2024;
  const random = Math.random();
  useTickerStore.getState().updateTicker(base + random, base + random + 0.3);
  useTickerStore.getState().updateTime();
}, 1000);
