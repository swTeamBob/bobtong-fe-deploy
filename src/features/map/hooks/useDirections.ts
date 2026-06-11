import { useState } from 'react';
import { useMapStore } from '../store/useMapStore';

interface Location {
  lat: number;
  lng: number;
}

export interface RouteInfo {
  distanceKm: number;
  carMinutes: number;
  walkMinutes: number;
}

export function useDirections() {
  const { setRoute, setRouteInfo } = useMapStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const getDirections = async (origin: Location, destination: Location) => {
    setIsLoading(true);
    setIsError(false);

    try {
      const response = await fetch(
        `/kakao-navi/v1/directions?origin=${origin.lng},${origin.lat}&destination=${destination.lng},${destination.lat}&summary=false`,
        {
          headers: {
            Authorization: `KakaoAK ${import.meta.env.VITE_KAKAO_REST_API_KEY}`,
          },
        },
      );

      const data = await response.json();
      const summary = data.routes[0].summary;

      // 거리/시간 계산
      const distanceKm = Math.round(summary.distance / 100) / 10; // 소수점 1자리
      const carMinutes = Math.ceil(summary.duration / 60);
      const walkMinutes = Math.ceil(summary.distance / 67); // 도보 평균 속도

      setRouteInfo({ distanceKm, carMinutes, walkMinutes });

      const vertexes = data.routes[0].sections[0].roads.flatMap((road: { vertexes: number[] }) => {
        const points = [];
        for (let i = 0; i < road.vertexes.length; i += 2) {
          points.push({ lng: road.vertexes[i], lat: road.vertexes[i + 1] });
        }
        return points;
      });

      setRoute(vertexes);
    } catch {
      setIsError(true);
      setRoute(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearRoute = () => {
    setRoute(null);
    setRouteInfo(null);
  };

  return { getDirections, clearRoute, isLoading, isError };
}
