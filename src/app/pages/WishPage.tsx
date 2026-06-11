import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWishStore } from '@/features/map/store/useWishStore';
import { useMapStore } from '@/features/map/store/useMapStore';
import { Heart, MapPin, ArrowLeft } from 'lucide-react';
import { BottomSheet } from '@/features/map/components/BottomSheet';
import type { Restaurant } from '@/features/map/store/useMapStore';

const MAIN_CATEGORIES = [
  '한식',
  '중식',
  '일식',
  '서양식',
  '주점',
  '구내식당·뷔페',
  '동남아시아',
  '기타 간이',
  '기타 외국',
];

export default function WishPage() {
  const { wishList, removeWish } = useWishStore();
  const { setSelectedRestaurant } = useMapStore();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filtered = selectedCategory
    ? wishList.filter((r) => r.category === selectedCategory)
    : wishList;

  const handleRestaurantClick = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  return (
    <div className="bg-background min-h-screen pb-16">
      {/* 헤더 */}
      <div className="bg-surface border-border sticky top-0 z-10 flex items-center gap-3 border-b px-4 py-4">
        <button onClick={() => navigate(-1)} className="text-text-muted hover:text-text">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-text text-[18px] font-semibold">찜한 식당</h1>
        <span className="text-text-muted text-sm">({wishList.length})</span>
      </div>

      {/* 카테고리 필터 */}
      {wishList.length > 0 && (
        <div className="bg-surface/90 border-border flex justify-center gap-1.5 border-b px-2 py-2 backdrop-blur-sm">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              !selectedCategory
                ? 'bg-primary border-primary text-white'
                : 'bg-surface border-border text-text-muted hover:border-primary hover:text-primary'
            }`}
          >
            전체
          </button>
          {MAIN_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-primary border-primary text-white'
                  : 'bg-surface border-border text-text-muted hover:border-primary hover:text-primary'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* 목록 */}
      {wishList.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-32">
          <Heart className="text-text-muted h-12 w-12" />
          <p className="text-text-muted text-sm">찜한 식당이 없습니다.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-32">
          <p className="text-text-muted text-sm">해당 카테고리의 찜한 식당이 없습니다.</p>
        </div>
      ) : (
        <ul className="divide-border divide-y px-4">
          {filtered.map((restaurant) => (
            <li
              key={restaurant.id}
              className="flex cursor-pointer items-center justify-between py-4"
              onClick={() => handleRestaurantClick(restaurant)}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-xs font-medium">
                    {restaurant.category}
                  </span>
                  <span className="text-text font-semibold">{restaurant.name}</span>
                </div>
                <div className="text-text-muted flex items-center gap-1 text-xs">
                  <MapPin className="h-3 w-3" />
                  {restaurant.address || '주소 정보 없음'}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeWish(restaurant.id);
                }}
                className="text-primary ml-4 shrink-0"
              >
                <Heart className="fill-primary h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 바텀시트 */}
      <div className="fixed right-0 bottom-16 left-0 z-30 md:mx-auto md:max-w-md">
        <BottomSheet />
      </div>
    </div>
  );
}
