// 루트 진입 시 로그인 여부에 따라 /main 또는 /login으로 분기
import { Navigate } from 'react-router-dom';

import { useAuthStore } from '@/features/auth/store/authStore';

export default function RootRedirect() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  return <Navigate to={isLoggedIn ? '/main' : '/login'} replace />;
}
