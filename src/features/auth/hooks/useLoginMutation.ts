// 로그인 뮤테이션 훅 — authApi.login을 TanStack Query useMutation으로 래핑
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { LoginError } from '../types/auth.types';
import type { LoginResult } from '../types/auth.types';
import { useAuthStore } from '../store/authStore';

type LoginVariables = { userId: string; password: string };

function getLoginDisplayMessage(error: unknown): string {
  if (error instanceof LoginError) {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        return '아이디 또는 비밀번호가 일치하지 않습니다';
      case 'NETWORK_ERROR':
        return '네트워크 연결을 확인해주세요';
      case 'SERVER_ERROR':
        return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
      default:
        return '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
    }
  }
  return '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
}

export function useLoginMutation() {
  const navigate = useNavigate();
  const storeLogin = useAuthStore((state) => state.login);

  const mutation = useMutation<LoginResult, LoginError | Error, LoginVariables>({
    mutationFn: ({ userId, password }) => authApi.login(userId, password),
    onSuccess: (result) => {
      storeLogin(result.token, result.user);
      navigate('/main', { replace: true });
    },
    onError: (error) => {
      // 디버깅용 콘솔 출력 유지 — 화면 표시는 displayError로 처리
      if (error instanceof LoginError) {
        console.error('Login failed:', error.code, error.message);
      } else {
        console.error('Unexpected error:', error);
      }
    },
  });

  return {
    ...mutation,
    displayError: mutation.isError ? getLoginDisplayMessage(mutation.error) : null,
  };
}
