// 폴더 도메인 타입 정의 — BE 응답/sync/FE 표시용 분리

// GET /auth/me/sync 응답 중 folder 부분
export interface SyncFolderDto {
  folderId: number; // int64
  folderName: string;
  shareToken?: string;
  recordIds: number[]; // int64[]
}

// POST /folders 응답 (FolderDetailResponse 기준)
export interface RawFolderCreateResponse {
  folderId: number; // int64
  folderName: string;
  shareToken?: string;
  recordIds?: number[];
}

// 폴더 상세/공유 응답에 담기는 기록 — 별점/태그/방문일 없음(graceful)
export interface RecordSimpleResponse {
  recordId: number; // int64
  photoUrls: string[];
  personalReview?: string;
}

// PUT /folders/{id}, GET /folders/share/{token} 응답
export interface FolderDetailResponse {
  folderId: number; // int64
  folderName: string;
  shareUrl?: string;
  records: RecordSimpleResponse[];
}

// FE 표시용
export interface FolderResult {
  folderId: string; // String(int64)
  folderName: string;
  recordIds: string[]; // String[]
  isShared: boolean;
  shareToken?: string;
  createdAt?: string;
}

export type FolderErrorCode = 'NOT_FOUND' | 'NETWORK_ERROR' | 'SERVER_ERROR' | 'LIMIT';

export class FolderError extends Error {
  code: FolderErrorCode;

  constructor(code: FolderErrorCode, message: string) {
    super(message);
    this.name = 'FolderError';
    this.code = code;
  }
}
