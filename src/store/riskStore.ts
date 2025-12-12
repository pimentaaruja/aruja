import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RiskState {
  accountSize: number;
  riskPercentage: number;
  dailyLossLimit: number;
  weeklyLossLimit: number;
  currentDailyLoss: number;
  currentWeeklyLoss: number;
  isEngineLocked: boolean;

  setRiskPercentage: (val: number) => void;
  setDailyLossLimit: (val: number) => void;
  setWeeklyLossLimit: (val: number) => void;
  addLoss: (amount: number) => void;
  resetLimits: () => void;
}

export const useRiskStore = create<RiskState>()(
  persist(
    (set) => ({
      accountSize: 10000,
      riskPercentage: 1.0,
      dailyLossLimit: 500,
      weeklyLossLimit: 1500,
      currentDailyLoss: 0,
      currentWeeklyLoss: 0,
      isEngineLocked: false,

      setRiskPercentage: (val) => set({ riskPercentage: val }),
      setDailyLossLimit: (val) => set({ dailyLossLimit: val }),
      setWeeklyLossLimit: (val) => set({ weeklyLossLimit: val }),
      
      addLoss: (amount) => set((state) => {
        const newDaily = state.currentDailyLoss + amount;
        const newWeekly = state.currentWeeklyLoss + amount;
        const locked = newDaily >= state.dailyLossLimit || newWeekly >= state.weeklyLossLimit;
        return {
            currentDailyLoss: newDaily,
            currentWeeklyLoss: newWeekly,
            isEngineLocked: locked
        };
      }),

      resetLimits: () => set({ currentDailyLoss: 0, isEngineLocked: false }),
    }),
    { name: 'risk-storage' }
  )
);
