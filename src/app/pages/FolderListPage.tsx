// 폴더 목록 페이지 (/folders) — 생성·이름변경·삭제·공유
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, Plus } from 'lucide-react';

import { DeleteFolderDialog } from '@/features/folder/components/DeleteFolderDialog';
import { FolderCard } from '@/features/folder/components/FolderCard';
import { FolderFormDialog } from '@/features/folder/components/FolderFormDialog';
import { ShareFolderDialog } from '@/features/folder/components/ShareFolderDialog';
import { MAX_FOLDERS } from '@/features/folder/constants/folderLimits';
import {
  useCreateFolder,
  useDeleteFolder,
  useFolders,
  useUpdateFolder,
} from '@/features/folder/hooks/useFolderQueries';
import { FolderError } from '@/features/folder/types/folder.types';
import type { FolderResult } from '@/features/folder/types/folder.types';
import { EmptyState, ErrorRetry, RecordsHubTabs } from '@/shared/components';
import { Toast } from '@/shared/components/Toast';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { Button } from '@/shared/components/ui/button';

const OFFLINE_MSG = '오프라인 상태에선 저장할 수 없어요';

export default function FolderListPage() {
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { toast, showToast, hideToast } = useToast();
  const { data: folders, isPending: isLoading, isError, refetch } = useFolders();
  const createFolder = useCreateFolder();
  const updateFolder = useUpdateFolder();
  const deleteFolder = useDeleteFolder();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<FolderResult | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FolderResult | null>(null);
  const [shareTarget, setShareTarget] = useState<FolderResult | null>(null);

  const folderCount = folders?.length ?? 0;
  const isAtLimit = folderCount >= MAX_FOLDERS;

  const createError =
    createFolder.error instanceof FolderError && createFolder.error.code === 'LIMIT'
      ? createFolder.error.message
      : undefined;

  const handleOpenCreate = () => {
    if (!isOnline) {
      showToast(OFFLINE_MSG, 'warning');
      return;
    }
    createFolder.reset();
    setCreateOpen(true);
  };

  const handleCreate = (name: string) => {
    if (!isOnline) {
      showToast(OFFLINE_MSG, 'warning');
      return;
    }
    createFolder.mutate(name, { onSuccess: () => setCreateOpen(false) });
  };

  const handleEdit = (name: string) => {
    if (!isOnline) {
      showToast(OFFLINE_MSG, 'warning');
      return;
    }
    if (!editTarget) return;
    updateFolder.mutate(
      { folderId: editTarget.folderId, name },
      { onSuccess: () => setEditTarget(null) },
    );
  };

  const handleDelete = () => {
    if (!isOnline) {
      showToast(OFFLINE_MSG, 'warning');
      return;
    }
    if (!deleteTarget) return;
    deleteFolder.mutate(deleteTarget.folderId, { onSuccess: () => setDeleteTarget(null) });
  };

  return (
    <div className="bg-surface min-h-screen px-4 pt-6 pb-16">
      <div className="mx-auto max-w-4xl">
        <RecordsHubTabs />
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-foreground text-xl font-medium">내 폴더</h1>
          <div className="flex flex-col items-end gap-1">
            <Button onClick={handleOpenCreate} disabled={isAtLimit || !isOnline}>
              <Plus className="h-4 w-4" />새 폴더
            </Button>
            {isAtLimit && (
              <p className="text-muted-foreground text-xs">
                폴더는 최대 {MAX_FOLDERS}개까지 만들 수 있어요
              </p>
            )}
          </div>
        </div>

        {/* 목록 */}
        {isLoading ? (
          <div className="text-muted-foreground py-12 text-center text-sm">불러오는 중...</div>
        ) : isError && !folders ? (
          <ErrorRetry onRetry={() => void refetch()} />
        ) : !folders || folders.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-10 w-10" />}
            title="폴더가 없습니다"
            description="새 폴더를 만들어 기록을 정리해보세요."
            action={
              <Button onClick={handleOpenCreate} disabled={isAtLimit || !isOnline}>
                <Plus className="h-4 w-4" />새 폴더 만들기
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {folders.map((folder) => (
              <FolderCard
                key={folder.folderId}
                folder={folder}
                onClick={() => navigate(`/folders/${folder.folderId}`)}
                onShare={() => setShareTarget(folder)}
                onEdit={() => setEditTarget(folder)}
                onDelete={() => setDeleteTarget(folder)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 생성 다이얼로그 */}
      <FolderFormDialog
        open={createOpen}
        onOpenChange={(v) => {
          if (!v) createFolder.reset();
          setCreateOpen(v);
        }}
        mode="create"
        isPending={createFolder.isPending}
        onSubmit={handleCreate}
        serverError={createError}
      />

      {/* 이름변경 다이얼로그 */}
      <FolderFormDialog
        open={editTarget !== null}
        onOpenChange={(v) => !v && setEditTarget(null)}
        mode="edit"
        initialName={editTarget?.folderName}
        isPending={updateFolder.isPending}
        onSubmit={handleEdit}
      />

      {/* 삭제 다이얼로그 */}
      {deleteTarget && (
        <DeleteFolderDialog
          open={deleteTarget !== null}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          folderName={deleteTarget.folderName}
          isPending={deleteFolder.isPending}
          onConfirm={handleDelete}
        />
      )}

      {/* 공유 다이얼로그 */}
      {shareTarget && (
        <ShareFolderDialog
          open={shareTarget !== null}
          onOpenChange={(v) => !v && setShareTarget(null)}
          folderName={shareTarget.folderName}
          shareToken={shareTarget.shareToken}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
