// 인증 관련 타입 정의

export interface User {
  userId: string;
  nickname: string;
}

// BE 로그인 응답 형식 — token 또는 accessToken 둘 다 허용
export interface RawLoginResponse {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  nickname?: string;
}

// store가 기대하는 형식
export type LoginResult = {
  token: string;
  user: User;
};

export interface SignupRequest {
  userId: string;
  password: string;
  nickname: string;
  authQuestion: string;
  authAnswer: string;
}

export type SignupErrorCode =
  | 'DUPLICATE_USER_ID'
  | 'DUPLICATE_NICKNAME'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class SignupError extends Error {
  code: SignupErrorCode;
  httpStatus: number | null;
  rawData: unknown;

  constructor(code: SignupErrorCode, httpStatus: number | null, rawData: unknown, message: string) {
    super(message);
    this.name = 'SignupError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.rawData = rawData;
  }
}

export type LoginErrorCode = 'INVALID_CREDENTIALS' | 'SERVER_ERROR' | 'NETWORK_ERROR' | 'UNKNOWN';

export class LoginError extends Error {
  code: LoginErrorCode;
  httpStatus: number | null;
  rawData: unknown;

  constructor(code: LoginErrorCode, httpStatus: number | null, rawData: unknown, message: string) {
    super(message);
    this.name = 'LoginError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.rawData = rawData;
  }
}
