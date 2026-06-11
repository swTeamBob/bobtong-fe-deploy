// import { apiClient } from '../../../shared/lib/axios';
// import type { RestaurantMapResponse } from '../../../shared/types/restaurant';

// interface SearchResponse {
//   content: RestaurantMapResponse[];
//   totalPages: number;
//   totalElements: number;
// }

// const PAGE_SIZE = 100;

// export const restaurantApi = {
//   searchRestaurants: async (
//     keyword: string,
//     page = 0,
//     categoryMain?: string,
//     categorySub?: string,
//     size = PAGE_SIZE,
//   ): Promise<SearchResponse> => {
//     const params: Record<string, string | number> = { page, size };
//     // keyword가 없으면 공백 1개라도 보내기 (백엔드 필수 파라미터 대응)
//     params.keyword = keyword.trim() || ' ';
//     if (categoryMain) params.categoryMain = categoryMain;
//     if (categorySub) params.categorySub = categorySub;

//     const response = await apiClient.get('/restaurant/search', { params });
//     return response.data;
//   },

//   searchAll: async (
//     keyword: string,
//     categoryMain?: string,
//     categorySub?: string,
//   ): Promise<RestaurantMapResponse[]> => {
//     const first = await restaurantApi.searchRestaurants(
//       keyword,
//       0,
//       categoryMain,
//       categorySub,
//       PAGE_SIZE,
//     );
//     let all = first.content ?? [];
//     const totalPages = first.totalPages ?? 1;

//     if (totalPages > 1) {
//       const rest = await Promise.all(
//         Array.from({ length: totalPages - 1 }, (_, i) =>
//           restaurantApi.searchRestaurants(keyword, i + 1, categoryMain, categorySub, PAGE_SIZE),
//         ),
//       );
//       rest.forEach((r) => {
//         all = all.concat(r.content ?? []);
//       });
//     }
//     return all;
//   },
// };

import { apiClient } from '../../../shared/lib/axios';
import type { RestaurantMapResponse } from '../../../shared/types/restaurant';

export const restaurantApi = {
  // ⭐️ 내 위치 반경 기준 데이터 무제한 조회 API
  searchNearby: async (
    lat: number,
    lng: number,
    radiusKm: number,
    keyword?: string,
    categoryMain?: string,
  ): Promise<RestaurantMapResponse[]> => {
    const params: Record<string, string | number> = {
      lat,
      lng,
      radius: radiusKm * 1000, // 미터 단위로 변환해서 백엔드 전달
      size: 10000, // 갯수 제한을 없애기 위해 넉넉한 값 설정 (또는 백엔드에서 size 파라미터 무시 처리)
      keyword: keyword?.trim() || ' ',
    };

    if (categoryMain) params.categoryMain = categoryMain;

    // 백엔드의 위치 검색 지원 엔드포인트로 요청 (백엔드 구현에 따라 '/restaurant/nearby' 등으로 변경 필요할 수 있음)
    const response = await apiClient.get('/restaurant/search', { params });

    // Page 응답({ content: [...] }) 구조인지, List 응답([...]) 구조인지에 맞춰 반환
    return response.data.content ?? response.data;
  },
};
