// 공유 폴더 열람 페이지 (/share/:token) — 공개(비로그인 가능), TabLayout 밖
import { Link, useParams } from 'react-router-dom';
import { Utensils } from 'lucide-react';

import { useSharedFolder } from '@/features/share/hooks/useSharedFolder';
import { ShareError } from '@/features/share/types/share.types';
import { RecordSummaryCard } from '@/features/record/components/RecordSummaryCard';
import { EmptyState, ErrorRetry } from '@/shared/components';

export default function SharedFolderPage() {
  const { token } = useParams<{ token: string }>();
  const { data: folder, isPending, error, refetch } = useSharedFolder(token);

  return (
    <div className="bg-surface min-h-screen">
      {/* 상단 헤더 */}
      <header className="border-border bg-surface border-b px-4 py-3">
        <div className="mx-auto flex max-w-4xl items-center gap-2">
          <div className="bg-primary flex h-7 w-7 items-center justify-center rounded-lg">
            <Utensils className="h-4 w-4 text-white" />
          </div>
          <span className="text-foreground text-sm font-medium">밥통</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* 로딩 */}
        {isPending && (
          <div className="flex items-center justify-center py-24">
            <p className="text-muted-foreground text-sm">불러오는 중...</p>
          </div>
        )}

        {/* 에러: 잘못된 링크(ShareError)는 재시도 없이 안내, 그 외(500/네트워크)는 재시도 */}
        {error && (
          <ErrorRetry
            message={
              error instanceof ShareError
                ? '존재하지 않거나 만료된 공유 링크입니다. 링크를 다시 확인해주세요.'
                : undefined
            }
            onRetry={error instanceof ShareError ? undefined : () => void refetch()}
          />
        )}

        {/* 정상 데이터 */}
        {folder && (
          <>
            {/* 폴더 타이틀 */}
            <div className="mb-6">
              <h1 className="text-foreground text-xl font-medium wrap-break-word">
                {folder.folderName}
              </h1>
            </div>

            {/* 빈 폴더 */}
            {folder.records.length === 0 ? (
              <EmptyState
                title="아직 기록이 없어요"
                description="이 폴더에는 공유된 기록이 없습니다."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {folder.records.map((record) => (
                  // onClick 미전달 → 표시 전용 (공개 뷰)
                  <RecordSummaryCard
                    key={record.recordId}
                    recordId={record.recordId}
                    restaurantName={record.restaurantName ?? '기록'}
                    rating={record.rating}
                    personalReview={record.personalReview}
                    visitDate={record.visitDate}
                    photoUrls={record.photoUrls}
                  />
                ))}
              </div>
            )}

            {/* CTA */}
            <div className="mt-12 flex justify-center">
              <Link to="/login" className="text-primary text-sm hover:underline">
                밥통에서 나만의 맛집 기록 시작하기 →
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
