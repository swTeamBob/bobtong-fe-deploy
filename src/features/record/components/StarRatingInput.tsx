// 별점 입력 위젯 — 0.5 단위 반쪽 클릭 + 키보드(←/→) 지원
import { Star } from 'lucide-react';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const TOTAL_STARS = 5;
const STEP = 0.5;

export function StarRatingInput({ value, onChange }: Props) {
  const handleClick = (starIndex: number, isLeftHalf: boolean) => {
    const newValue = isLeftHalf ? starIndex - STEP : starIndex;
    onChange(newValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(Math.min(TOTAL_STARS, value + STEP));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(Math.max(STEP, value - STEP));
    }
  };

  return (
    <div
      role="slider"
      aria-label="별점"
      aria-valuenow={value}
      aria-valuemin={STEP}
      aria-valuemax={TOTAL_STARS}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="flex items-center gap-0.5 focus:outline-none"
    >
      {Array.from({ length: TOTAL_STARS }, (_, i) => {
        const starNumber = i + 1;
        const fillLevel = Math.min(Math.max(value - i, 0), 1); // 0=빈, 0.5=반, 1=가득

        return (
          <span key={starNumber} className="relative inline-block cursor-pointer select-none">
            {/* 빈 별 (배경) */}
            <Star className="text-border h-7 w-7" strokeWidth={1.5} />
            {/* 채워진 별 (clip으로 비율 조절) */}
            {fillLevel > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillLevel * 100}%` }}
              >
                <Star
                  className="h-7 w-7"
                  style={{ color: 'var(--color-rating)', fill: 'var(--color-rating)' }}
                  strokeWidth={1.5}
                />
              </span>
            )}
            {/* 왼쪽 절반 클릭 영역 */}
            <span
              className="absolute inset-y-0 left-0 w-1/2"
              onClick={() => handleClick(starNumber, true)}
            />
            {/* 오른쪽 절반 클릭 영역 */}
            <span
              className="absolute inset-y-0 right-0 w-1/2"
              onClick={() => handleClick(starNumber, false)}
            />
          </span>
        );
      })}
      <span className="text-muted-foreground ml-2 text-sm tabular-nums">
        {value > 0 ? value.toFixed(1) : '—'}
      </span>
    </div>
  );
}
