import { create } from 'zustand';
import { Strategy } from '../types';

const bundledStrategies: Strategy[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `strat-${i}`,
  name: `XAUUSD Strategy ${i + 1}`,
  description: 'Bundled strategy for Gold trading based on momentum and key levels.',
  rules: { type: 'condition', operator: 'AND', conditions: [] },
  active: false,
}));

interface StrategiesState {
  strategies: Strategy[];
  toggleStrategy: (id: string) => void;
  updateStrategy: (id: string, strategy: Partial<Strategy>) => void;
}

export const useStrategiesStore = create<StrategiesState>((set) => ({
  strategies: bundledStrategies,
  toggleStrategy: (id) => set((state) => ({
    strategies: state.strategies.map(s => s.id === id ? { ...s, active: !s.active } : s)
  })),
  updateStrategy: (id, updates) => set((state) => ({
    strategies: state.strategies.map(s => s.id === id ? { ...s, ...updates } : s)
  })),
}));
