import { useEffect } from 'react';
import { MapView } from '../../features/map/components/MapView';
import { SearchBar } from '../../features/map/components/SearchBar';
import { BottomSheet } from '@/features/map/components/BottomSheet';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useOfflineCache } from '@/shared/hooks/useOfflineCache';

export const HomePage = () => {
  const isOnline = useOnlineStatus();
  const { loadCachedRestaurants } = useOfflineCache();

  // 오프라인 감지 시(연결 상태가 바뀔 때만) 캐시 데이터 불러오기.
  // loadCachedRestaurants는 매 렌더 새로 생성되므로 deps에 넣으면 오프라인 중 매 렌더 호출→
  // setRestaurants 리렌더 루프가 생긴다. isOnline 전환 시점에만 실행하도록 의도적으로 제외.
  useEffect(() => {
    if (!isOnline) {
      loadCachedRestaurants();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  return (
    <div className="bg-background text-text relative h-dvh w-full overflow-hidden">
      {/* 오프라인 배너 (디자인 토큰: 노란 계열 rating 토큰 재사용) */}
      {!isOnline && (
        <div className="bg-rating text-text absolute top-0 right-0 left-0 z-50 py-1 text-center text-xs font-medium">
          오프라인 상태입니다. 이전 검색 결과를 표시합니다.
        </div>
      )}

      {/* 1. 상단 검색 영역 */}
      <div className="absolute top-0 left-1/2 z-20 w-full max-w-2xl -translate-x-1/2 p-3 pt-5">
        <SearchBar />
      </div>

      {/* 2. 메인 지도 영역 */}
      <main className="absolute inset-0 z-0 pb-16">
        <MapView />
      </main>

      {/* 3. 식당 상세 바텀시트 */}
      <div className="absolute right-0 bottom-16 left-0 z-30 md:mx-auto md:max-w-md">
        <BottomSheet />
      </div>

      {/* 하단 4탭 nav는 TabLayout이 제공(이전 중복 nav 제거) */}
    </div>
  );
};
