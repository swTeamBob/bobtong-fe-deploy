// 식당 검색 API — GET /api/restaurant/search
// BE 응답 형식 변경 시 adaptRestaurant 함수만 수정
import { apiClient } from '@/shared/lib/axios';
import type { RawRestaurantResponse, Restaurant } from '../types/restaurant.types';

// 어댑터: BE raw 응답 → FE Restaurant 타입
function adaptRestaurant(raw: RawRestaurantResponse): Restaurant {
  return {
    restaurantId: raw.restaurantId,
    name: raw.name,
    branchName: raw.branchName,
    categoryMain: raw.categoryMain,
    categorySub: raw.categorySub,
    roadAddress: raw.roadAddress,
    latitude: raw.latitude,
    longitude: raw.longitude,
  };
}

export const restaurantApi = {
  async searchRestaurants(keyword: string, page = 0, size = 10): Promise<Restaurant[]> {
    const response = await apiClient.get<{ content: RawRestaurantResponse[] }>(
      '/restaurant/search',
      { params: { keyword, page, size } },
    );
    return response.data.content.map(adaptRestaurant);
  },
};
