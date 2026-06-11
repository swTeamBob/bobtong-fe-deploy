import { useNavigate } from 'react-router-dom';
import { useMapStore } from '../store/useMapStore';
import { useWishStore } from '../store/useWishStore';
import { useDirections } from '../hooks/useDirections';
import { Toast } from '@/shared/components/Toast';
import { useToast } from '@/shared/hooks/useToast';
import { X, Heart, PenLine, Navigation } from 'lucide-react';

export const BottomSheet = () => {
  const {
    selectedRestaurant,
    setSelectedRestaurant,
    myLocation,
    setCenter,
    setRestaurants,
    setLevel,
    setShowWish,
  } = useMapStore();
  const { addWish, removeWish, isWished } = useWishStore();
  const { getDirections, isLoading, isError } = useDirections();
  const { toast, showToast, hideToast } = useToast();
  const navigate = useNavigate();

  if (!selectedRestaurant) return null;

  const wished = isWished(selectedRestaurant.id);

  const handleWish = () => {
    if (wished) {
      removeWish(selectedRestaurant.id);
    } else {
      addWish(selectedRestaurant);
    }
  };

  const handleDirections = async () => {
    if (!myLocation) {
      showToast('내 위치를 가져올 수 없습니다.', 'error');
      return;
    }

    await getDirections(
      { lat: myLocation.lat, lng: myLocation.lng },
      { lat: selectedRestaurant.lat, lng: selectedRestaurant.lng },
    );

    if (isError) {
      showToast('길찾기에 실패했습니다.', 'error');
      return;
    }

    // 목적지 핀 표시
    setRestaurants([selectedRestaurant]);

    // 두 점 사이 거리에 따라 줌 레벨 자동 조정
    const latDiff = Math.abs(myLocation.lat - selectedRestaurant.lat);
    const lngDiff = Math.abs(myLocation.lng - selectedRestaurant.lng);
    const maxDiff = Math.max(latDiff, lngDiff);

    const zoomLevel =
      maxDiff > 2
        ? 13
        : maxDiff > 1
          ? 12
          : maxDiff > 0.5
            ? 11
            : maxDiff > 0.1
              ? 10
              : maxDiff > 0.05
                ? 8
                : 7;

    // 내 위치와 목적지가 모두 보이도록 중간 지점으로 이동
    const midLat = (myLocation.lat + selectedRestaurant.lat) / 2;
    const midLng = (myLocation.lng + selectedRestaurant.lng) / 2;

    setShowWish(false);
    setLevel(zoomLevel);
    setCenter(midLat, midLng);
    setSelectedRestaurant(null);
    navigate('/main');
  };

  const handleClose = () => {
    setSelectedRestaurant(null);
  };

  return (
    // 1. 크기 통일 - h-64 고정
    <div className="bg-surface border-border w-full rounded-t-2xl border-t p-[32px_24px] shadow-lg transition-transform duration-300 sm:p-[40px_36px]">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <button
        onClick={handleClose}
        className="text-text-muted hover:text-text absolute top-5 right-5 transition-colors"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="mt-2">
        <span className="bg-primary/10 text-primary mb-2 inline-block rounded-md px-2 py-1 text-xs font-medium">
          {selectedRestaurant.category}
        </span>
        <h2 className="text-text mb-2 text-[20px] font-semibold">{selectedRestaurant.name}</h2>

        <div className="text-text-muted mt-3 space-y-1 text-[14px]">
          <p>📍 {selectedRestaurant.address || '주소 정보 없음'}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={handleDirections}
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover flex w-full items-center justify-center gap-2 rounded-lg px-4 py-[11px] font-medium text-white transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            길찾기
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleWish}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-[11px] font-medium transition-colors ${
                wished
                  ? 'bg-primary border-primary text-white'
                  : 'border-primary text-primary hover:bg-primary/10'
              }`}
            >
              <Heart className={`h-4 w-4 ${wished ? 'fill-white' : ''}`} />
              {wished ? '찜 완료' : '내 목록에 저장'}
            </button>

            <button
              onClick={() =>
                navigate('/records/new', { state: { restaurant: selectedRestaurant } })
              }
              className="border-primary text-primary hover:bg-primary/10 flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-[11px] font-medium transition-colors"
            >
              <PenLine className="h-4 w-4" />
              기록 작성
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
