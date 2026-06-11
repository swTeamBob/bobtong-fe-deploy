// 공유 폴더 열람 도메인 타입 — GET /folders/share/{token} 기반

// 공유 뷰에 표시되는 기록 — 사진/리뷰가 핵심, 나머지는 응답에 있으면 표시(graceful)
export interface SharedRecord {
  recordId: string;
  photoUrls: string[];
  personalReview?: string;
  restaurantName?: string;
  rating?: number;
  visitDate?: string;
}

export interface SharedFolder {
  folderName: string;
  records: SharedRecord[];
}

export type ShareErrorCode = 'NOT_FOUND' | 'EXPIRED' | 'NETWORK_ERROR';

export class ShareError extends Error {
  code: ShareErrorCode;

  constructor(code: ShareErrorCode, message: string) {
    super(message);
    this.name = 'ShareError';
    this.code = code;
  }
}
