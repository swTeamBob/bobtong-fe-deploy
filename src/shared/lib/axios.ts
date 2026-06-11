// axios 인스턴스 — 인터셉터로 JWT 자동 첨부 및 401/403 처리
import axios from 'axios';

import { useAuthStore } from '@/features/auth/store/authStore';
import type { ApiError } from '@/shared/types/api';

// 비로그인 접근이 정상인 공개 라우트. 여기서 401/403이 나도 로그아웃·강제 리다이렉트하지 않는다
// (공유 수신자가 /share에서 /login으로 튕기지 않도록). 인증 라우트에선 기존 동작 유지.
const PUBLIC_PATH_PREFIXES = ['/login', '/signup', '/forgot-password', '/share/'];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: authStore에서 토큰 읽어 헤더 첨부
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터: 401/403 처리 + 에러 정규화
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // 인증 실패 — 인증 라우트에서만 로그아웃 후 로그인 페이지로.
    // 공개 라우트(/share 등)에서는 세션을 건드리지 않고 아래 ApiError로 정규화해 흘려보냄.
    if ((status === 401 || status === 403) && !isPublicPath(window.location.pathname)) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    const apiError: ApiError = {
      status: status ?? 0,
      code: error.response?.data?.code ?? 'UNKNOWN_ERROR',
      message: error.response?.data?.message ?? error.message,
    };
    return Promise.reject(apiError);
  },
);
