// 폴더 상세 페이지 (/folders/:folderId) — 기록 목록 + 기록 담기 + 새 기록 작성
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { AddRecordDialog } from '@/features/folder/components/AddRecordDialog';
import { useFolders } from '@/features/folder/hooks/useFolderQueries';
import { useMyRecords } from '@/features/record/hooks';
import { RecordSummaryCard } from '@/features/record/components/RecordSummaryCard';
import { BackHeader, EmptyState } from '@/shared/components';
import { Toast } from '@/shared/components/Toast';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { Button } from '@/shared/components/ui/button';

const OFFLINE_MSG = '오프라인 상태에선 저장할 수 없어요';

export default function FolderDetailPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { toast, showToast, hideToast } = useToast();
  const { data: folders, isPending: isLoading } = useFolders();
  const { data: allRecords = [] } = useMyRecords();
  const [addOpen, setAddOpen] = useState(false);

  const folder = folders?.find((f) => f.folderId === folderId);
  const folderRecords = allRecords.filter((r) => folder?.recordIds.includes(r.id));

  if (isLoading) {
    return (
      <div className="bg-surface flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground text-sm">불러오는 중...</p>
      </div>
    );
  }

  if (!folder) {
    return (
      <div className="bg-surface flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground text-sm">폴더를 찾을 수 없습니다.</p>
        <Link to="/folders" className="text-primary text-sm hover:underline">
          폴더 목록으로
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen px-4 pt-8 pb-16">
      <div className="mx-auto max-w-4xl">
        {/* 헤더 */}
        <div className="mb-4 flex items-center gap-3">
          <BackHeader label="내 폴더" to="/folders" />
          <h1 className="text-foreground min-w-0 flex-1 truncate text-xl font-medium">
            {folder.folderName}
          </h1>
        </div>
        {/* 액션 버튼 */}
        <div className="mb-6 flex gap-2">
          <Button
            variant="outline"
            disabled={!isOnline}
            onClick={() => {
              if (!isOnline) {
                showToast(OFFLINE_MSG, 'warning');
                return;
              }
              setAddOpen(true);
            }}
          >
            기록 담기
          </Button>
          <Button
            disabled={!isOnline}
            onClick={() => {
              if (!isOnline) {
                showToast(OFFLINE_MSG, 'warning');
                return;
              }
              navigate('/records/new', {
                state: { folderId: folder.folderId, folderName: folder.folderName },
              });
            }}
          >
            <Plus className="h-4 w-4" />새 기록 작성
          </Button>
        </div>

        {/* 기록 목록 */}
        {folderRecords.length === 0 ? (
          <EmptyState
            title="아직 기록이 없습니다"
            description="위의 '기록 담기'로 기존 기록을 넣거나 새 기록을 작성해보세요."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {folderRecords.map((record) => (
              <RecordSummaryCard
                key={record.id}
                recordId={record.id}
                restaurantName={record.restaurantName}
                rating={record.rating}
                personalReview={record.personalReview}
                visitDate={record.visitDate}
                photoUrls={record.photoUrls}
                onClick={() => navigate(`/records/${record.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      <AddRecordDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        folderId={folder.folderId}
        existingRecordIds={folder.recordIds}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
