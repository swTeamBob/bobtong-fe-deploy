// 폴더 조회/뮤테이션 훅
// C1(생성·목록): sync 기반 / 실 BE
// C2(수정·삭제·담기·공유): mock — 추후 교체
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { SYNC_KEY, useSync } from '@/features/record/hooks/useRecordQueries';
import { useAuthStore } from '@/features/auth/store/authStore';
import { folderApi } from '../api/folderApi';
import type { SyncFolderDto, FolderResult } from '../types/folder.types';

export const FOLDERS_KEY = SYNC_KEY; // sync와 동일

// sync에서 폴더 목록 파생
export function useFolders() {
  const { data, ...rest } = useSync();
  return {
    ...rest,
    data: data?.folders.map(adaptSyncFolder),
  };
}

function adaptSyncFolder(dto: SyncFolderDto): FolderResult {
  return {
    folderId: String(dto.folderId),
    folderName: dto.folderName,
    recordIds: dto.recordIds.map(String),
    isShared: Boolean(dto.shareToken),
    shareToken: dto.shareToken,
  };
}

// POST /folders (C1)
export function useCreateFolder() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.userId ?? '');
  return useMutation({
    mutationFn: (name: string) => folderApi.createFolder(userId, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: SYNC_KEY }),
  });
}

// ── C2 Mock 훅 (추후 교체) ────────────────────────────────────────────────────

export function useUpdateFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ folderId, name }: { folderId: string; name: string }) =>
      folderApi.updateFolder(folderId, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: SYNC_KEY }),
  });
}

export function useDeleteFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (folderId: string) => folderApi.deleteFolder(folderId),
    onSuccess: () => qc.invalidateQueries({ queryKey: SYNC_KEY }),
  });
}

export function useAddRecordToFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ folderId, recordId }: { folderId: string; recordId: string }) =>
      folderApi.addRecordToFolder(folderId, recordId),
    onSuccess: () => qc.invalidateQueries({ queryKey: SYNC_KEY }),
  });
}
