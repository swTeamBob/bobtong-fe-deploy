// 기록 요약 카드 — (사진 있으면 좌측 썸네일) 식당명+별점 / 리뷰 2줄 말줄임 / 날짜 우하단
// onClick 전달 시 interactive(클릭 이동), 미전달 시 표시 전용(공유 뷰 등)
// rating/visitDate는 sync 시점에 없을 수 있어 optional 처리 / 사진 없거나 로드 실패면 썸네일 영역 생략
import { useState } from 'react';
import { Star } from 'lucide-react';

interface Props {
  recordId: string;
  restaurantName: string;
  rating?: number;
  personalReview?: string;
  visitDate?: string;
  photoUrls?: string[];
  onClick?: () => void;
}

export function RecordSummaryCard({
  restaurantName,
  rating,
  personalReview,
  visitDate,
  photoUrls,
  onClick,
}: Props) {
  const isInteractive = Boolean(onClick);
  // 여러 장이면 첫 사진을 썸네일로 사용. 로드 실패 시 텍스트 전용 카드로 폴백(깨진 이미지 숨김)
  const [thumbFailed, setThumbFailed] = useState(false);
  const thumbnail = thumbFailed ? undefined : photoUrls?.[0];

  // 썸네일 유무와 무관하게 동일한 내용 블록 (식당명+별점 / 리뷰 / 날짜)
  const content = (
    <>
      {/* 상단: 식당명(좌) + 별점(우, 없으면 생략) */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-foreground min-w-0 flex-1 truncate text-sm font-medium">
          {restaurantName}
        </p>
        {rating !== undefined && (
          <div className="flex shrink-0 items-center gap-1">
            <Star
              className="h-3.5 w-3.5"
              style={{ color: 'var(--color-rating)', fill: 'var(--color-rating)' }}
            />
            <span className="text-muted-foreground text-xs tabular-nums">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* 본문: 리뷰 최대 2줄 + 말줄임 */}
      {personalReview && (
        <p className="text-muted-foreground line-clamp-2 text-xs">{personalReview}</p>
      )}

      {/* 우하단: 날짜 (없으면 생략) */}
      {visitDate && (
        <div className="flex justify-end">
          <span className="text-muted-foreground text-xs">{visitDate.slice(0, 10)}</span>
        </div>
      )}
    </>
  );

  return (
    <div
      onClick={onClick}
      className={`border-border bg-card rounded-xl border p-4 transition-colors ${
        isInteractive ? 'hover:bg-muted/40 cursor-pointer' : 'cursor-default'
      }`}
    >
      {thumbnail ? (
        <div className="flex gap-3">
          <img
            src={thumbnail}
            alt=""
            onError={() => setThumbFailed(true)}
            className="h-16 w-16 shrink-0 rounded-lg object-cover"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">{content}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">{content}</div>
      )}
    </div>
  );
}
