// 로그인된 사용자를 /main으로 차단하는 라우트 가드 (로그인, 회원가입 등)
import { Navigate } from 'react-router-dom';

import { useAuthStore } from '@/features/auth/store/authStore';

interface Props {
  children: React.ReactNode;
}

export default function PublicRoute({ children }: Props) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  if (isLoggedIn) {
    return <Navigate to="/main" replace />;
  }

  return children;
}
