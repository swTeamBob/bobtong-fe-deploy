// 회원가입 뮤테이션 훅 — authApi.signup을 TanStack Query useMutation으로 래핑
import { useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { authApi } from '../api/authApi';
import { SignupError } from '../types/auth.types';
import type { SignupRequest } from '../types/auth.types';

function getFieldError(error: unknown): { field: 'userId' | 'nickname'; message: string } | null {
  if (!(error instanceof SignupError)) return null;
  if (error.code === 'DUPLICATE_USER_ID') return { field: 'userId', message: error.message };
  if (error.code === 'DUPLICATE_NICKNAME') return { field: 'nickname', message: error.message };
  return null;
}

function getDisplayError(
  error: unknown,
  fieldError: ReturnType<typeof getFieldError>,
): string | null {
  if (!(error instanceof SignupError) || fieldError !== null) return null;
  switch (error.code) {
    case 'VALIDATION_ERROR':
      return error.message;
    case 'NETWORK_ERROR':
      return '네트워크 연결을 확인해주세요';
    case 'SERVER_ERROR':
      return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
    default:
      return '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
  }
}

export function useSignupMutation() {
  const navigate = useNavigate();

  const mutation = useMutation<unknown, SignupError | Error, SignupRequest>({
    mutationFn: (data: SignupRequest) => authApi.signup(data),
    onSuccess: () => {
      navigate('/login', { replace: true });
    },
    onError: (error) => {
      console.error('[Signup error]', error);
    },
  });

  // mutation.error가 바뀔 때만 새 객체 생성 — 렌더마다 새 참조가 생기면 SignupPage의 useEffect 무한 루프 발생
  const fieldError = useMemo(() => getFieldError(mutation.error), [mutation.error]);
  const displayError = useMemo(
    () => getDisplayError(mutation.error, fieldError),
    [mutation.error, fieldError],
  );

  return {
    ...mutation,
    fieldError,
    displayError,
  };
}
