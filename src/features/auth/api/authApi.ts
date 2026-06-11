// 인증 API — 로그인/회원가입 실제 BE 호출
import { AxiosError } from 'axios';

import type { RawLoginResponse, LoginResult, SignupRequest } from '../types/auth.types';
import { LoginError, SignupError } from '../types/auth.types';
import { apiClient } from '@/shared/lib/axios';

// 어댑터: BE raw 응답 → store 형식 (BE 응답 형식이 바뀌어도 이 함수만 수정)
// token 키 또는 accessToken 키 모두 수용 (BE 구현에 따라 다름)
function adaptLoginResponse(raw: RawLoginResponse): LoginResult {
  const token = raw.token ?? raw.accessToken ?? '';
  const nickname = raw.nickname ?? '';

  if (!token) {
    console.warn(
      '[auth] 로그인 응답에 token/accessToken 없음 — 후속 요청에 Bearer 토큰이 첨부되지 않습니다.',
    );
  }
  if (!nickname) {
    console.warn(
      '[auth] 로그인 응답에 nickname 없음 — 마이페이지/환영 문구가 빈 값. BE에 nickname 포함 요청 필요.',
    );
  }

  return {
    token,
    user: {
      userId: raw.userId ?? '',
      nickname,
    },
  };
}

async function loginRequest(userId: string, password: string): Promise<RawLoginResponse> {
  try {
    const response = await apiClient.post<RawLoginResponse>('/auth/login', {
      userId,
      password,
    });
    return response.data;
  } catch (error) {
    const status: number | null =
      error instanceof AxiosError
        ? (error.response?.status ?? null)
        : ((error as { status?: number }).status ?? null);

    if (status !== null && status >= 400 && status < 500) {
      throw new LoginError(
        'INVALID_CREDENTIALS',
        status,
        error,
        '아이디 또는 비밀번호가 일치하지 않습니다',
      );
    }
    if (status !== null && status >= 500) {
      throw new LoginError(
        'SERVER_ERROR',
        status,
        error,
        '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요',
      );
    }
    if (status === 0 || status === null) {
      throw new LoginError('NETWORK_ERROR', null, null, '네트워크 연결을 확인해주세요');
    }
    throw new LoginError('UNKNOWN', null, error, '알 수 없는 오류가 발생했습니다');
  }
}

// ==========================================
// 실제 BE 호출 — 인터셉터가 ApiError { status, code, message }로 변환
// ==========================================
async function signupRequest(data: SignupRequest): Promise<unknown> {
  try {
    const response = await apiClient.post('/auth/signup', data);
    return response.data;
  } catch (error) {
    const err = error as { status?: number; code?: string; message?: string };
    const status = err.status ?? null;
    const code = err.code ?? null;
    const message = err.message ?? '';

    if (status !== null && status >= 400 && status < 500) {
      if (code === 'DUPLICATE_USER_ID') {
        throw new SignupError('DUPLICATE_USER_ID', status, error, message);
      }
      if (code === 'DUPLICATE_NICKNAME') {
        throw new SignupError('DUPLICATE_NICKNAME', status, error, message);
      }
      throw new SignupError('VALIDATION_ERROR', status, error, message || '입력값을 확인해주세요');
    }
    if (status !== null && status >= 500) {
      throw new SignupError(
        'SERVER_ERROR',
        status,
        error,
        '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요',
      );
    }
    if (status === 0 || status === null) {
      throw new SignupError('NETWORK_ERROR', null, null, '네트워크 연결을 확인해주세요');
    }
    throw new SignupError('UNKNOWN', null, error, '알 수 없는 오류가 발생했습니다');
  }
}

// ── 비밀번호 찾기 ────────────────────────────────────────────────────────────
// 세 엔드포인트 모두 토큰 없이 호출 (BE permitAll 필요 — 401 시 멈추고 보고)

interface RawPasswordQuestionResponse {
  userId: string;
  authQuestion: string;
}

async function getPasswordQuestionRequest(userId: string): Promise<RawPasswordQuestionResponse> {
  try {
    const response = await apiClient.get<RawPasswordQuestionResponse>(
      '/auth/users/password/question',
      { params: { userId } },
    );
    return response.data;
  } catch (error) {
    const err = error as { status?: number; message?: string };
    const status = err.status ?? (error instanceof AxiosError ? error.response?.status : null);
    if (status === 400) {
      throw Object.assign(new Error('존재하지 않는 아이디입니다'), { status: 400 });
    }
    if (status !== null && status !== undefined && status >= 500) {
      throw Object.assign(new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'), {
        status,
      });
    }
    throw Object.assign(new Error('네트워크 연결을 확인해주세요'), { status: 0 });
  }
}

async function verifyPasswordAnswerRequest(userId: string, authAnswer: string): Promise<void> {
  try {
    await apiClient.post('/auth/users/password/verify', { userId, authAnswer });
  } catch (error) {
    const err = error as { status?: number; message?: string };
    const status = err.status ?? (error instanceof AxiosError ? error.response?.status : null);
    if (status !== null && status !== undefined && status >= 400 && status < 500) {
      throw Object.assign(new Error('답변이 일치하지 않습니다'), { status });
    }
    if (status !== null && status !== undefined && status >= 500) {
      throw Object.assign(new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'), {
        status,
      });
    }
    throw Object.assign(new Error('네트워크 연결을 확인해주세요'), { status: 0 });
  }
}

async function resetPasswordRequest(
  userId: string,
  authAnswer: string,
  newPassword: string,
): Promise<void> {
  try {
    await apiClient.patch('/auth/users/password/reset', { userId, authAnswer, newPassword });
  } catch (error) {
    const err = error as { status?: number; message?: string };
    const status = err.status ?? (error instanceof AxiosError ? error.response?.status : null);
    if (status !== null && status !== undefined && status >= 400 && status < 500) {
      throw Object.assign(new Error('요청이 올바르지 않습니다. 처음부터 다시 시도해주세요'), {
        status,
      });
    }
    if (status !== null && status !== undefined && status >= 500) {
      throw Object.assign(new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'), {
        status,
      });
    }
    throw Object.assign(new Error('네트워크 연결을 확인해주세요'), { status: 0 });
  }
}

// ── 회원 탈퇴 ────────────────────────────────────────────────────────────────
// DELETE /auth/me/del { password } — 현재 로그인 유저 삭제 (Bearer 토큰은 인터셉터 자동 첨부)
async function deleteUserRequest(password: string): Promise<void> {
  try {
    await apiClient.delete('/auth/me/del', { data: { password } });
  } catch (error) {
    const err = error as { status?: number };
    const status = err.status ?? (error instanceof AxiosError ? error.response?.status : null);
    if (status !== null && status !== undefined && status >= 400 && status < 500) {
      throw Object.assign(new Error('비밀번호가 일치하지 않습니다'), { status });
    }
    if (status !== null && status !== undefined && status >= 500) {
      throw Object.assign(new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'), {
        status,
      });
    }
    throw Object.assign(new Error('네트워크 연결을 확인해주세요'), { status: 0 });
  }
}

export const authApi = {
  async login(userId: string, password: string): Promise<LoginResult> {
    const raw = await loginRequest(userId, password);
    return adaptLoginResponse(raw);
  },

  async deleteUser(password: string): Promise<void> {
    await deleteUserRequest(password);
  },

  signup: signupRequest,

  async getPasswordQuestion(userId: string): Promise<{ authQuestion: string }> {
    const raw = await getPasswordQuestionRequest(userId);
    return { authQuestion: raw.authQuestion };
  },

  async verifyPasswordAnswer(userId: string, authAnswer: string): Promise<void> {
    await verifyPasswordAnswerRequest(userId, authAnswer);
  },

  async resetPassword(userId: string, authAnswer: string, newPassword: string): Promise<void> {
    await resetPasswordRequest(userId, authAnswer, newPassword);
  },

  // PATCH /auth/me/nickname { nickname } — 로그인 유저(Bearer 토큰)의 닉네임 변경. 성공 200.
  // 에러는 인터셉터가 ApiError{ status, code, message }로 정규화 → 호출부에서 code 분기.
  // 중복 시 회원가입과 동일하게 code: 'DUPLICATE_NICKNAME'. 401/403은 인터셉터가 전역 로그아웃.
  async updateNickname(nickname: string): Promise<void> {
    await apiClient.patch('/auth/me/nickname', { nickname });
  },
};
