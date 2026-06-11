import { useEffect } from 'react';
import { useMapStore } from '@/features/map/store/useMapStore';
import type { Restaurant } from '@/features/map/store/useMapStore';

const CACHE_KEY = 'bobtong-restaurants-cache';

export function useOfflineCache() {
  const { restaurants, setRestaurants } = useMapStore();

  // 식당 데이터 있을 때마다 localStorage에 저장
  useEffect(() => {
    if (restaurants.length > 0) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(restaurants));
    }
  }, [restaurants]);

  // 오프라인 시 캐시된 데이터 불러오기
  const loadCachedRestaurants = () => {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed: Restaurant[] = JSON.parse(cached);
      setRestaurants(parsed);
      return true; // 캐시 있음
    }
    return false; // 캐시 없음
  };

  return { loadCachedRestaurants };
}
