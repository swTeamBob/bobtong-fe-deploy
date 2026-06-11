// 기록 API — BE 실연동. BE 응답 변경 시 어댑터(adapt*)만 수정.
import { apiClient } from '@/shared/lib/axios';
import { useAuthStore } from '@/features/auth/store/authStore';
import type { SyncFolderDto } from '@/features/folder/types/folder.types';
import type {
  MultipartCreateInput,
  MultipartUpdateInput,
  RawRecordResponse,
  RecordResult,
  SyncRecordDto,
} from '../types/record.types';

// ── sync 응답 타입 ─────────────────────────────────────────────────────────────

export interface SyncDataResponse {
  folders: SyncFolderDto[];
  records: SyncRecordDto[];
}

// ── 어댑터 ────────────────────────────────────────────────────────────────────

// sync record → FE RecordResult (rating/visitDate/tags 없으면 undefined — graceful)
export function adaptSyncRecord(dto: SyncRecordDto): RecordResult {
  return {
    id: String(dto.recordId),
    restaurantId: dto.restaurantId,
    restaurantName: dto.restaurantName,
    personalReview: dto.personalReview,
    photoUrls: dto.photoUrls,
    rating: dto.rating,
    visitDate: dto.visitDate,
    tags: dto.tags,
  };
}

// POST/PUT 응답 → FE RecordResult (풀 데이터)
function adaptRecordResponse(raw: RawRecordResponse): RecordResult {
  return {
    id: String(raw.recordId),
    restaurantId: '',
    restaurantName: raw.name + (raw.branchName ? ` ${raw.branchName}` : ''),
    rating: raw.rating,
    visitDate: raw.visitDate,
    photoUrls: raw.photoUrls,
    personalReview: raw.personalReview,
    tags: raw.tags,
  };
}

// ── API ───────────────────────────────────────────────────────────────────────

export const recordApi = {
  // GET /auth/me/sync — 내 기록·폴더 목록을 한 번에 반환
  async getSync(): Promise<SyncDataResponse> {
    const res = await apiClient.get<SyncDataResponse>('/auth/me/sync');
    return res.data;
  },

  // POST /records (multipart)
  // FormData: images 파트(File[]) + request 파트(JSON Blob)
  async create(input: MultipartCreateInput): Promise<RecordResult> {
    const formData = new FormData();
    input.photoFiles.forEach((f) => formData.append('images', f));

    const request = {
      userId: input.userId,
      name: input.name,
      branchName: input.branchName,
      roadAddress: input.roadAddress,
      folderId: input.folderId,
      rating: input.rating,
      visitDate: input.visitDate,
      personalReview: input.personalReview ?? '',
      tags: input.tags,
    };
    formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));

    const res = await apiClient.post<RawRecordResponse>('/records', formData, {
      headers: { 'Content-Type': undefined }, // 브라우저가 multipart boundary 자동 설정
    });
    return adaptRecordResponse(res.data);
  },

  // PUT /records/{id} (multipart)
  async updateRecord(id: string, input: MultipartUpdateInput): Promise<RecordResult> {
    const formData = new FormData();
    input.photoFiles.forEach((f) => formData.append('images', f));

    const request = {
      personalReview: input.personalReview ?? '',
      rating: input.rating,
      visitDate: input.visitDate,
      tags: input.tags,
    };
    formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));

    const res = await apiClient.put<RawRecordResponse>(`/records/${id}`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return adaptRecordResponse(res.data);
  },

  // DELETE /records/{id}
  async deleteRecord(id: string): Promise<void> {
    await apiClient.delete(`/records/${id}`);
  },

  // 기본 폴더 보장 — "미분류"가 없으면 POST /folders로 생성 후 folderId 반환
  async ensureDefaultFolder(
    existingFolders: { folderId: string; folderName: string }[],
  ): Promise<number> {
    const found = existingFolders.find((f) => f.folderName === '미분류');
    if (found) return Number(found.folderId);

    const userId = useAuthStore.getState().user?.userId ?? '';
    const res = await apiClient.post<{ folderId: number }>('/folders', {
      userId,
      folderName: '미분류',
    });
    return res.data.folderId;
  },
};
