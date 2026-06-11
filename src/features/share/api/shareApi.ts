// 공유 폴더 열람 API — GET /folders/share/{token} (permitAll, 비로그인 접근 가능)
import { apiClient } from '@/shared/lib/axios';
import type { FolderDetailResponse } from '@/features/folder/types/folder.types';
import type { ApiError } from '@/shared/types/api';

import type { SharedFolder } from '../types/share.types';
import { ShareError } from '../types/share.types';

// BE가 RecordSimpleResponse에 식당명/별점/방문일을 더 줄 수 있어 느슨하게 수신
type SharedRecordRaw = FolderDetailResponse['records'][number] & {
  restaurantName?: string;
  rating?: number;
  visitDate?: string;
};

// 어댑터: FolderDetailResponse → SharedFolder (한 곳에서만 매핑)
function adaptSharedFolder(raw: FolderDetailResponse): SharedFolder {
  return {
    folderName: raw.folderName,
    records: (raw.records as SharedRecordRaw[]).map((r) => ({
      recordId: String(r.recordId),
      photoUrls: r.photoUrls ?? [],
      personalReview: r.personalReview,
      restaurantName: r.restaurantName,
      rating: r.rating,
      visitDate: r.visitDate,
    })),
  };
}

export const shareApi = {
  async getSharedFolder(token: string): Promise<SharedFolder> {
    try {
      const res = await apiClient.get<FolderDetailResponse>(`/folders/share/${token}`);
      return adaptSharedFolder(res.data);
    } catch (err) {
      // 인터셉터가 정규화한 ApiError 기준 — 400/404는 잘못되거나 만료된 토큰
      const status = (err as ApiError)?.status;
      if (status === 400 || status === 404) {
        throw new ShareError('NOT_FOUND', '존재하지 않거나 만료된 공유 링크입니다');
      }
      throw err;
    }
  },
};
