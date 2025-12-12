import { create } from 'zustand';

interface NavigationState {
  isSidebarExpanded: boolean;
  activeTab: string;
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  isSidebarExpanded: true,
  activeTab: 'signals',
  toggleSidebar: () => set((state) => ({ isSidebarExpanded: !state.isSidebarExpanded })),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
