// 페이지 상단 복귀 헤더 — label과 이동 대상(to 또는 onBack)을 받아 재사용
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface Props {
  label: string;
  to?: string;
  onBack?: () => void;
}

export default function BackHeader({ label, to, onBack }: Props) {
  const navigate = useNavigate();

  if (to) {
    return (
      <Link
        to={to}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[13px] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => (onBack ? onBack() : navigate(-1))}
      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[13px] transition-colors"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </button>
  );
}
