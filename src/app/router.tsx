// 앱 전체 라우트를 선언적으로 정의하는 라우터 설정 (페이지는 lazy 청크 분할)
// 이 파일은 컴포넌트가 아니라 router 설정 객체를 내보내므로 Fast Refresh 룰은 해당 없음
/* eslint-disable react-refresh/only-export-components */
import { Suspense, lazy, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { createBrowserRouter } from 'react-router-dom';

import { PrivateRoute, PublicRoute } from '@/shared/components';
import TabLayout from '@/shared/layouts/TabLayout';

// 라우트 컴포넌트 lazy 로드 — 각 페이지가 별도 청크가 되어 초기 번들에서 분리됨.
// 특히 /main(HomePage)의 지도+카카오 SDK가 별도 청크로 빠진다.
const RootRedirect = lazy(() => import('./pages/RootRedirect'));
const SharedFolderPage = lazy(() => import('./pages/SharedFolderPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const RecordCreatePage = lazy(() => import('./pages/RecordCreatePage'));
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const MyPage = lazy(() => import('./pages/MyPage'));
const WishPage = lazy(() => import('./pages/WishPage'));
const RecordListPage = lazy(() => import('./pages/RecordListPage'));
const RecordDetailPage = lazy(() => import('./pages/RecordDetailPage'));
const FolderListPage = lazy(() => import('./pages/FolderListPage'));
const FolderDetailPage = lazy(() => import('./pages/FolderDetailPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// 청크 로딩 중 전체 화면 폴백
function PageFallback() {
  return (
    <div className="bg-surface flex min-h-screen items-center justify-center">
      <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
    </div>
  );
}

// lazy 페이지를 Suspense 경계로 감싸는 헬퍼
const s = (node: ReactNode) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

export const router = createBrowserRouter([
  { path: '/', element: s(<RootRedirect />) },

  // ── 공개 페이지 (인증·TabLayout 밖) ─────────────────
  { path: '/share/:token', element: s(<SharedFolderPage />) },

  // ── 인증 화면 (nav 없음) ──────────────────────────────
  { path: '/login', element: <PublicRoute>{s(<LoginPage />)}</PublicRoute> },
  { path: '/signup', element: <PublicRoute>{s(<SignupPage />)}</PublicRoute> },
  { path: '/forgot-password', element: <PublicRoute>{s(<ForgotPasswordPage />)}</PublicRoute> },

  // ── 폼 화면 (nav 없음, BackHeader만) ─────────────────
  // /records/new를 /:recordId 보다 먼저 선언해 static 매칭 우선
  { path: '/records/new', element: <PrivateRoute>{s(<RecordCreatePage />)}</PrivateRoute> },
  {
    path: '/records/:recordId/edit',
    element: <PrivateRoute>{s(<RecordCreatePage />)}</PrivateRoute>,
  },

  // ── TabLayout (하단 4탭 nav 있음, auth 포함) ──────────
  {
    element: <TabLayout />,
    children: [
      { path: '/main', element: s(<HomePage />) },
      { path: '/mypage', element: s(<MyPage />) },
      { path: '/wishes', element: s(<WishPage />) },
      { path: '/records', element: s(<RecordListPage />) },
      { path: '/records/:recordId', element: s(<RecordDetailPage />) },
      { path: '/folders', element: s(<FolderListPage />) },
      { path: '/folders/:folderId', element: s(<FolderDetailPage />) },
    ],
  },

  // TODO: features/search 페이지 (Phase 3)
  // TODO: features/profile 페이지 (Phase 5)
  { path: '*', element: s(<NotFoundPage />) },
]);
