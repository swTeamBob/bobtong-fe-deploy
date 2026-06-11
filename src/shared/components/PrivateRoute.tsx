// 비로그인 사용자를 /login으로 차단하는 라우트 가드
// Phase 2 이후 from state 추가하여 로그인 후 원래 경로로 복귀 가능하게 확장 예정
import { Navigate } from 'react-router-dom';

import { useAuthStore } from '@/features/auth/store/authStore';

interface Props {
  children: React.ReactNode;
}

export default function PrivateRoute({ children }: Props) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
