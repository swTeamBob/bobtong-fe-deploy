// 하단 4탭 nav가 있는 공용 레이아웃 — TabLayout 안 라우트에만 nav 표시
import { BookOpen, Heart, Map, User } from 'lucide-react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuthStore } from '@/features/auth/store/authStore';
import OfflineBanner from '@/shared/components/OfflineBanner';

const TABS = [
  { label: '홈', icon: Map, path: '/main' as string | null },
  { label: '찜한식당', icon: Heart, path: '/wishes' as string | null },
  { label: '내기록', icon: BookOpen, path: '/records' as string | null },
  { label: '마이페이지', icon: User, path: '/mypage' as string | null },
];

function isTabActive(tabPath: string | null, locationPath: string): boolean {
  if (!tabPath) return false;
  if (tabPath === '/records') {
    return locationPath.startsWith('/records') || locationPath.startsWith('/folders');
  }
  return locationPath.startsWith(tabPath);
}

export default function TabLayout() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const location = useLocation();
  const navigate = useNavigate();

  if (!isLoggedIn) return <Navigate to="/login" replace />;

  return (
    <>
      <OfflineBanner />
      <Outlet />

      {/* 하단 탭 nav — 기존 HomePage nav 스타일 그대로 이동 */}
      <nav className="bg-surface border-border pb-safe fixed right-0 bottom-0 left-0 z-40 flex h-16 items-center justify-around border-t">
        {TABS.map(({ label, icon: Icon, path }) => {
          const active = isTabActive(path, location.pathname);

          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (!path) return;
                navigate(path);
              }}
              className={`flex h-full w-full flex-col items-center justify-center transition-colors ${
                active ? 'text-primary' : 'text-text-muted hover:text-primary'
              }`}
            >
              <Icon className="mb-1 h-6 w-6" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
