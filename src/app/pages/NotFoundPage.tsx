// 존재하지 않는 경로 접근 시 표시되는 404 페이지
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-text text-8xl font-bold">404</p>
      <p className="text-text text-xl">페이지를 찾을 수 없습니다.</p>
      <Link to="/" className="text-primary hover:text-primary-hover text-sm underline">
        홈으로 돌아가기
      </Link>
    </div>
  );
}
