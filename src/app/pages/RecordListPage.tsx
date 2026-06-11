// 내 기록 목록 페이지 (/records) — 반응형 카드 그리드 + 상단 기록 작성 버튼
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { RecordSummaryCard } from '@/features/record/components/RecordSummaryCard';
import { useMyRecords } from '@/features/record/hooks';
import { EmptyState, ErrorRetry, RecordsHubTabs } from '@/shared/components';
import { Toast } from '@/shared/components/Toast';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { Button } from '@/shared/components/ui/button';

const OFFLINE_MSG = '오프라인 상태에선 저장할 수 없어요';

export default function RecordListPage() {
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { toast, showToast, hideToast } = useToast();
  const { data: records, isPending, isError, refetch } = useMyRecords();

  const handleWriteClick = () => {
    if (!isOnline) {
      showToast(OFFLINE_MSG, 'warning');
      return;
    }
    navigate('/records/new');
  };

  return (
    <div className="bg-surface min-h-screen px-4 pt-6 pb-16">
      <div className="mx-auto max-w-4xl">
        <RecordsHubTabs />
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-foreground text-xl font-medium">내 기록</h1>
          <Button onClick={handleWriteClick} disabled={!isOnline}>
            <Plus className="h-4 w-4" />
            기록 작성
          </Button>
        </div>

        {isPending ? (
          <div className="text-muted-foreground py-12 text-center text-sm">불러오는 중...</div>
        ) : isError && !records ? (
          // 캐시도 없고 네트워크/서버 오류 → 친절한 안내 + (온라인일 때) 재시도
          <ErrorRetry
            message={isOnline ? undefined : '저장된 기록이 없어요. 온라인에서 한 번 불러와 주세요.'}
            onRetry={isOnline ? () => void refetch() : undefined}
          />
        ) : !records || records.length === 0 ? (
          <EmptyState
            title="아직 기록이 없습니다"
            description="식당을 방문하고 첫 기록을 남겨보세요."
            action={
              <Button onClick={handleWriteClick} disabled={!isOnline}>
                <Plus className="h-4 w-4" />첫 기록 남기기
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {records.map((record) => (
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

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
