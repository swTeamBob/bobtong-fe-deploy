import { useEffect, useRef, useState } from 'react';
import { Map, MapMarker, CustomOverlayMap, Polyline, useKakaoLoader } from 'react-kakao-maps-sdk';
import { useMapStore } from '../store/useMapStore';
import { getCurrentLocation } from '@/shared/lib/geo';
import { LocateFixed, X } from 'lucide-react';

interface Bounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

export const MapView = () => {
  const {
    center,
    restaurants,
    setSelectedRestaurant,
    route,
    setCenter,
    myLocation,
    setMyLocation,
    setRoute,
    level,
    routeInfo,
    setRouteInfo,
  } = useMapStore();
  const isMarkerClicked = useRef(false);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [prevRestaurants, setPrevRestaurants] = useState(restaurants);
  const [locating, setLocating] = useState(true); // 위치 확보 전까지 지도 숨김

  const [loading, error] = useKakaoLoader({
    appkey: import.meta.env.VITE_KAKAO_JS_KEY,
  });

  // 최초 1회: 위치 먼저 확보한 뒤에 지도 렌더
  useEffect(() => {
    getCurrentLocation().then((loc) => {
      if (loc) {
        setMyLocation(loc.lat, loc.lng);
        setCenter(loc.lat, loc.lng);
      }
      setLocating(false); // 성공/실패 모두 여기서 지도 표시
    });
  }, [setCenter, setMyLocation]);

  const goMyLocation = async () => {
    const loc = await getCurrentLocation();
    if (loc) {
      setMyLocation(loc.lat, loc.lng);
      setCenter(loc.lat + 0.0000001, loc.lng);
      setTimeout(() => {
        setCenter(loc.lat, loc.lng);
      }, 50);
    }
  };

  if (loading || locating) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gray-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
        <p className="text-sm text-gray-500">현재 위치를 불러오는 중...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-red-100 text-red-500">
        지도를 불러오지 못했습니다.
      </div>
    );
  }

  // 새 검색 결과가 들어오면 영역 필터 초기화
  if (prevRestaurants !== restaurants) {
    setPrevRestaurants(restaurants);
    if (bounds !== null) setBounds(null);
  }

  const visible = !bounds
    ? restaurants
    : restaurants.filter(
        (r) =>
          r.lat >= bounds.swLat &&
          r.lat <= bounds.neLat &&
          r.lng >= bounds.swLng &&
          r.lng <= bounds.neLng,
      );

  const MAX_PINS = 80;
  const shown = visible.slice(0, MAX_PINS);

  return (
    <div className="relative h-full w-full">
      {/* 길찾기 정보 */}
      {routeInfo && (
        <div className="bg-surface border-border absolute bottom-36 left-1/2 z-10 flex -translate-x-1/2 gap-4 rounded-full border px-4 py-2 text-sm whitespace-nowrap shadow-md">
          <span className="text-text-muted">📏 {routeInfo.distanceKm}km</span>
          <span className="text-text-muted">
            🚗{' '}
            {Math.floor(routeInfo.carMinutes / 60) > 0
              ? `${Math.floor(routeInfo.carMinutes / 60)}시간 `
              : ''}
            {routeInfo.carMinutes % 60}분
          </span>
          <span className="text-text-muted">
            🚶{' '}
            {Math.floor(routeInfo.walkMinutes / 60) > 0
              ? `${Math.floor(routeInfo.walkMinutes / 60)}시간 `
              : ''}
            {routeInfo.walkMinutes % 60}분
          </span>
        </div>
      )}

      <div className="absolute right-0.5 bottom-5 z-10 flex -translate-x-1/2 gap-2">
        <button
          onClick={goMyLocation}
          className="bg-surface border-border text-text flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium shadow-md"
        >
          <LocateFixed className="h-4 w-4" />내 위치
        </button>

        {route && (
          <button
            onClick={() => {
              setRoute(null);
              setRouteInfo(null);
            }}
            className="bg-primary flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white shadow-md"
          >
            <X className="h-4 w-4" />
            길찾기 종료
          </button>
        )}
      </div>

      <Map
        center={center}
        style={{ width: '100%', height: '100%' }}
        level={level}
        isPanto={true}
        onClick={() => {
          if (isMarkerClicked.current) {
            isMarkerClicked.current = false;
            return;
          }
          setSelectedRestaurant(null);
        }}
        onIdle={(map) => {
          const b = map.getBounds();
          const sw = b.getSouthWest();
          const ne = b.getNorthEast();
          setBounds({
            swLat: sw.getLat(),
            swLng: sw.getLng(),
            neLat: ne.getLat(),
            neLng: ne.getLng(),
          });
        }}
      >
        {myLocation && (
          <MapMarker
            position={{ lat: myLocation.lat, lng: myLocation.lng }}
            image={{
              src: 'https://t1.daumcdn.net/mapjsapi/images/marker.png',
              size: { width: 24, height: 35 },
            }}
          />
        )}

        {shown.map((restaurant) => (
          <CustomOverlayMap
            key={restaurant.id}
            position={{ lat: restaurant.lat, lng: restaurant.lng }}
            yAnchor={1.2}
            clickable={true}
          >
            <button
              onClick={() => {
                isMarkerClicked.current = true;
                setSelectedRestaurant(restaurant);
                setTimeout(() => {
                  isMarkerClicked.current = false;
                }, 100);
              }}
              className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-gray-800 shadow-md hover:border-blue-400"
            >
              <span className="mr-1 text-blue-500">[{restaurant.category}]</span>
              {restaurant.name}
            </button>
          </CustomOverlayMap>
        ))}

        {route && (
          <Polyline
            path={route}
            strokeWeight={5}
            // 카카오 지도 SDK가 hex 문자열을 요구 — CSS 변수/토큰 적용 불가라 그대로 둠
            strokeColor="#FF4B4B"
            strokeOpacity={0.8}
            strokeStyle="solid"
          />
        )}
      </Map>
    </div>
  );
};
