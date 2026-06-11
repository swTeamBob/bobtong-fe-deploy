// 조회 실패 공통 안내 — 친절 메시지 + 다시 시도 버튼(onRetry 있을 때만)
import { RefreshCw } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorRetry({
  message = '일시적인 문제로 불러오지 못했어요. 잠시 후 다시 시도해주세요.',
  onRetry,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <p className="text-muted-foreground max-w-xs text-sm">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          다시 시도
        </Button>
      )}
    </div>
  );
}
