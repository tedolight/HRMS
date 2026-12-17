import { create } from 'zustand';

export const useHeadStore = create((set) => ({
  user: null,
  phase: 'loading',
  setUser: (user) => set({ user }),
  setPhase: (phase) => set({ phase }),
  signOutState: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('hrms_head_token');
    }
    set({ user: null, phase: 'ready' });
  },
}));
