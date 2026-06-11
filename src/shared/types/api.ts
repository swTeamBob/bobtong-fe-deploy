// 공통 API 타입 정의 — BE API 명세 확정되면 ApiResponse 형태 재조정 필요

export interface ApiError {
  status: number;
  code: string;
  message: string;
}

// BE 응답 공통 래퍼 (명세 확정 전 임시 구조)
export interface ApiResponse<T> {
  data: T;
  message?: string;
}
