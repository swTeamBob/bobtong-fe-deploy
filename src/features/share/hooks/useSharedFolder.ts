// 공유 폴더 데이터를 조회하는 훅 — 토큰 기반, 공개 접근
import { useQuery } from '@tanstack/react-query';

import { shareApi } from '../api/shareApi';

export function useSharedFolder(token: string | undefined) {
  return useQuery({
    queryKey: ['share', token],
    queryFn: () => shareApi.getSharedFolder(token!),
    enabled: Boolean(token),
    retry: false,
  });
}
