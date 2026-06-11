// 식당 도메인 타입 정의
export interface Restaurant {
  restaurantId: string;
  name: string;
  branchName?: string;
  categoryMain: string;
  categorySub: string;
  roadAddress: string;
  latitude?: number;
  longitude?: number;
}

// BE raw 응답 — GET /api/restaurant/search 기준
export type RawRestaurantResponse = {
  restaurantId: string;
  name: string;
  branchName?: string;
  categoryMain: string;
  categorySub: string;
  roadAddress: string;
  latitude: number;
  longitude: number;
};

export type RestaurantErrorCode = 'NETWORK_ERROR' | 'SERVER_ERROR';

export class RestaurantError extends Error {
  code: RestaurantErrorCode;

  constructor(code: RestaurantErrorCode, message: string) {
    super(message);
    this.name = 'RestaurantError';
    this.code = code;
  }
}
