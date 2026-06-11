// 기록 상세 페이지 (/records/:recordId) — sync + 작성/수정 캐시에서 표시
// rating/visitDate/tags는 sync 시점에 없을 수 있어 graceful 처리
import { useState } from 'react';
import { Loader2, Pencil, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useDeleteRecordMutation, useRecord } from '@/features/record/hooks';
import { BackHeader } from '@/shared/components';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';

export default function RecordDetailPage() {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const { data: record, isPending } = useRecord(recordId);
  const deleteMutation = useDeleteRecordMutation();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDelete = () => {
    deleteMutation.mutate(recordId!, {
      onSuccess: () => navigate('/records', { replace: true }),
    });
  };

  if (isPending) {
    return (
      <div className="bg-surface flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground text-sm">불러오는 중...</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="bg-surface flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground text-sm">기록을 찾을 수 없습니다.</p>
        <Link to="/records" className="text-primary text-sm hover:underline">
          목록으로
        </Link>
      </div>
    );
  }

  const rating = record.rating ?? 0;
  const tags = record.tags ?? [];

  return (
    <div className="bg-surface min-h-screen px-4 pt-8 pb-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4">
          <BackHeader label="내 기록" to="/records" />
        </div>

        {/* 식당명 + 액션 */}
        <div className="mb-6 flex items-start justify-between gap-3">
          <h1 className="text-foreground min-w-0 flex-1 truncate text-xl font-medium">
            {record.restaurantName}
          </h1>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/records/${recordId}/edit`)}
            >
              <Pencil className="h-4 w-4" />
              수정
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              삭제
            </Button>
          </div>
        </div>

        {/* 상세 정보 */}
        <div className="border-border bg-card flex flex-col gap-5 rounded-xl border p-5">
          {/* 별점 — rating 없으면 생략 (sync 시점에 미포함 가능) */}
          {record.rating !== undefined && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs font-medium">별점</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => {
                  const full = i + 1 <= rating;
                  const half = !full && i + 0.5 <= rating;
                  return (
                    <Star
                      key={i}
                      className="h-5 w-5"
                      style={{
                        color: 'var(--color-rating)',
                        fill: full || half ? 'var(--color-rating)' : 'transparent',
                        opacity: half ? 0.6 : 1,
                      }}
                    />
                  );
                })}
                <span className="text-muted-foreground ml-1 text-sm tabular-nums">
                  {rating.toFixed(1)}
                </span>
              </div>
            </div>
          )}

          {/* 방문일 — visitDate 없으면 생략 */}
          {record.visitDate && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs font-medium">방문일</span>
              <span className="text-foreground text-sm">{record.visitDate.slice(0, 10)}</span>
            </div>
          )}

          {/* 사진 */}
          {record.photoUrls.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-xs font-medium">사진</span>
              <div className="flex flex-wrap gap-2">
                {record.photoUrls.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`사진 ${i + 1}`}
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {/* 한줄평 */}
          {record.personalReview && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs font-medium">한줄평</span>
              <p className="text-foreground text-sm wrap-break-word whitespace-pre-wrap">
                {record.personalReview}
              </p>
            </div>
          )}

          {/* 태그 — tags 없으면 생략 */}
          {tags.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-xs font-medium">태그</span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-muted text-foreground rounded-full px-2.5 py-0.5 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 작성일 */}
          {record.createdAt && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs font-medium">작성일</span>
              <span className="text-muted-foreground text-xs">
                {new Date(record.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>기록을 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              삭제 시 담긴 폴더에서도 제거됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  삭제 중...
                </>
              ) : (
                '삭제'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
