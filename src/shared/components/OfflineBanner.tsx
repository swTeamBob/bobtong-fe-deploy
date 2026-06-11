// 오프라인 상태일 때 상단에 표시되는 배너
import { WifiOff } from 'lucide-react';

import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="border-border bg-muted text-muted-foreground flex items-center justify-center gap-2 border-b px-4 py-2 text-xs">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>오프라인 — 저장된 기록을 보고 있어요</span>
    </div>
  );
}
