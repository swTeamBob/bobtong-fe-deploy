// 기록(Record) 도메인 타입 — BE 응답/sync/FE 표시용 분리

// GET /auth/me/sync 응답 중 record 부분 (rating/tags/visitDate는 BE 추가 예정)
export interface SyncRecordDto {
  recordId: number; // int64
  restaurantId: string;
  restaurantName: string;
  personalReview?: string;
  photoUrls: string[];
  // BE가 곧 추가 예정 — 없어도 에러 없이 동작해야 함
  rating?: number;
  visitDate?: string;
  tags?: string[];
}

// POST/PUT /records 응답
export interface RawRecordResponse {
  recordId: number; // int64
  name: string;
  branchName?: string;
  rating: number;
  roadAddress: string;
  personalReview?: string;
  visitDate: string;
  photoUrls: string[];
  tags: string[];
}

// FE 표시용 — rating/visitDate/tags는 sync 시점에 없을 수 있음(graceful)
export interface RecordResult {
  id: string; // String(recordId)
  restaurantId: string;
  restaurantName: string;
  rating?: number;
  visitDate?: string;
  photoUrls: string[];
  personalReview?: string;
  tags?: string[];
  createdAt?: string;
}

// 기록 생성 multipart 파라미터
export interface MultipartCreateInput {
  userId: string;
  name: string;
  branchName: string;
  roadAddress: string;
  folderId: number;
  rating: number;
  visitDate: string; // ISO datetime
  personalReview?: string;
  tags: string[];
  photoFiles: File[];
}

// 기록 수정 multipart 파라미터
export interface MultipartUpdateInput {
  rating: number;
  visitDate: string; // ISO datetime
  personalReview?: string;
  tags: string[];
  photoFiles: File[]; // 빈 배열이면 기존 이미지 유지
}

export type RecordErrorCode = 'VALIDATION' | 'NETWORK_ERROR' | 'SERVER_ERROR';

export class RecordError extends Error {
  code: RecordErrorCode;

  constructor(code: RecordErrorCode, message: string) {
    super(message);
    this.name = 'RecordError';
    this.code = code;
  }
}
