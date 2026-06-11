// 전역 인증 상태 스토어 — JWT 토큰과 사용자 정보를 localStorage에 persist
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { User } from '@/features/auth/types/auth.types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setNickname: (nickname: string) => void;
  getToken: () => string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoggedIn: false,

      login: (token, user) => set({ token, user, isLoggedIn: true }),

      logout: () => set({ token: null, user: null, isLoggedIn: false }),

      // 닉네임만 갱신 — persist(partialize의 user)에 포함되어 새로고침 후에도 유지.
      // store 갱신 즉시 이를 구독하는 메인 환영문구/마이페이지가 리렌더되어 새 닉네임 표시.
      setNickname: (nickname) =>
        set((state) => (state.user ? { user: { ...state.user, nickname } } : {})),

      // React 외부(axios 인터셉터 등)에서 훅 없이 토큰 접근할 때 사용
      getToken: () => get().token,
    }),
    {
      name: 'bobtong-auth',
      storage: createJSONStorage(() => localStorage),
      // isLoggedIn은 token 유무로 복원하므로 저장 제외
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          state.isLoggedIn = true;
        }
      },
    },
  ),
);
