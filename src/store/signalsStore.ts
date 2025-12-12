import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { EngineParameters, Signal } from '../types';

interface SignalsState {
  activeSignals: Signal[];
  history: Signal[];
  parameters: EngineParameters;
  presets: Record<string, EngineParameters>;
  winRate: number;
  
  addSignal: (signal: Signal) => void;
  updateSignal: (id: string, updates: Partial<Signal>) => void;
  updateParameters: (params: Partial<EngineParameters>) => void;
  savePreset: (name: string) => void;
  loadPreset: (name: string) => void;
}

const defaultParams: EngineParameters = {
  smcEnabled: true,
  liquidityEnabled: true,
  fibLevels: [0.382, 0.5, 0.618],
  killZones: [
    { name: 'London', start: '08:00', end: '11:00', enabled: true },
    { name: 'NY', start: '13:00', end: '16:00', enabled: true },
  ],
  riskPerTrade: 1.0,
};

export const useSignalsStore = create<SignalsState>()(
  persist(
    (set) => ({
      activeSignals: [],
      history: [],
      parameters: defaultParams,
      presets: { 'Default': defaultParams },
      winRate: 0,

      addSignal: (signal) => set((state) => ({ activeSignals: [signal, ...state.activeSignals] })),
      
      updateSignal: (id, updates) => set((state) => {
        const active = state.activeSignals.map(s => s.id === id ? { ...s, ...updates } : s);
        // Move to history if closed
        const closed = active.find(s => s.id === id && (s.status === 'Closed' || s.status === 'Cancelled'));
        if (closed) {
            return {
                activeSignals: active.filter(s => s.id !== id),
                history: [closed, ...state.history]
            };
        }
        return { activeSignals: active };
      }),

      updateParameters: (params) => set((state) => ({ parameters: { ...state.parameters, ...params } })),
      
      savePreset: (name) => set((state) => ({ 
        presets: { ...state.presets, [name]: state.parameters } 
      })),
      
      loadPreset: (name) => set((state) => ({ 
        parameters: state.presets[name] || state.parameters 
      })),
    }),
    {
      name: 'signals-storage',
    }
  )
);
