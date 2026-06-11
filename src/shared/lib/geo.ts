export interface LatLng {
  lat: number;
  lng: number;
}

// 브라우저 현재 위치 1회 조회 (실패 시 null)
export const getCurrentLocation = (): Promise<LatLng | null> =>
  new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });

// 두 좌표 사이 실제 거리(km) - 하버사인
export const distanceKm = (a: LatLng, b: LatLng): number => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// 한국 좌표 범위 안인지
export const isInKorea = (lat: number | null, lng: number | null): boolean =>
  lat != null && lng != null && lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;
