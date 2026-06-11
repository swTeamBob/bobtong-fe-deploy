// 빈 상태 공통 안내 — 아이콘(선택)·제목·설명(선택)·CTA(선택)를 일관된 레이아웃으로 표시
import type { ReactNode } from 'react';

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <p className="text-foreground text-sm font-medium">{title}</p>
      {description && <p className="text-muted-foreground max-w-xs text-sm">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
