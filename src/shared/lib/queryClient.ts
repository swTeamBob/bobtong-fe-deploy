// QueryClient 인스턴스 — 앱 전체 서버 상태 캐시 설정
import { QueryClient } from '@tanstack/react-query';

const CACHE_24H = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: CACHE_24H, // 24h: persist 캐시 유효 시간과 맞춤
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      // 오프라인일 때 캐시 데이터를 사용 (stale 상태여도 표시)
      networkMode: 'offlineFirst',
    },
    mutations: {
      retry: 0,
    },
  },
});
