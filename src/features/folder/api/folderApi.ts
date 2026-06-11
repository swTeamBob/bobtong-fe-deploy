// 폴더 API — C1·C2 모두 실 BE 연동 (목록은 /auth/me/sync 경유)
import { apiClient } from '@/shared/lib/axios';
import type { FolderResult, RawFolderCreateResponse } from '../types/folder.types';

// 어댑터: POST /folders 응답 → FolderResult
function adaptFolderCreate(raw: RawFolderCreateResponse): FolderResult {
  return {
    folderId: String(raw.folderId),
    folderName: raw.folderName,
    recordIds: (raw.recordIds ?? []).map(String),
    isShared: false,
    shareToken: raw.shareToken,
  };
}

// ── C1: 실 BE 연동 ───────────────────────────────────────────────────────────

export const folderApi = {
  // POST /folders { userId, folderName }
  async createFolder(userId: string, folderName: string): Promise<FolderResult> {
    const res = await apiClient.post<RawFolderCreateResponse>('/folders', { userId, folderName });
    return adaptFolderCreate(res.data);
  },

  // PUT /folders/{id} { folderName } — 이름 변경 (성공 시 호출부에서 sync refetch)
  async updateFolder(folderId: string, folderName: string): Promise<void> {
    await apiClient.put(`/folders/${folderId}`, { folderName });
  },

  // DELETE /folders/{id} — 폴더만 삭제(내부 기록은 BE에 남음)
  async deleteFolder(folderId: string): Promise<void> {
    await apiClient.delete(`/folders/${folderId}`);
  },

  // POST /folders/{folderId}/records { recordId } — 폴더에 기록 담기
  async addRecordToFolder(folderId: string, recordId: string): Promise<void> {
    await apiClient.post(`/folders/${folderId}/records`, { recordId: Number(recordId) });
  },
};
