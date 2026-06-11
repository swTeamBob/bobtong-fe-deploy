// 라우터 셋업 확인용 환영 페이지 — /main 경로에서 렌더됨
import { useAuthStore } from '@/features/auth/store/authStore';

export default function WelcomePage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-text text-6xl font-bold">밥통</h1>
      <div className="bg-primary h-0.5 w-24" />
      <p className="text-text text-xl">맛집을 기록하고 공유하세요</p>
      <p className="text-text-muted text-sm">
        {user ? `환영합니다, ${user.nickname}님` : '환영합니다'}
      </p>
      <button
        onClick={logout}
        className="text-text-muted hover:text-error mt-4 text-sm underline transition-colors"
      >
        로그아웃 (임시)
      </button>
    </div>
  );
}
