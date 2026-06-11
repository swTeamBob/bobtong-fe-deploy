// import { useState, useEffect } from 'react';
// import { useMapStore } from '../store/useMapStore';
// import { restaurantApi } from '../api/restaurantAPI';
// import { Search, Heart } from 'lucide-react';
// import type { RestaurantMapResponse } from '@/shared/types/restaurant';
// import { Toast } from '@/shared/components/Toast';
// import { useToast } from '@/shared/hooks/useToast';
// import { getCurrentLocation, distanceKm, isInKorea } from '@/shared/lib/geo';
// import { useWishStore } from '../store/useWishStore';

// const MAIN_CATEGORIES = [
//   '한식',
//   '중식',
//   '일식',
//   '서양식',
//   '주점',
//   '구내식당·뷔페',
//   '동남아시아',
//   '기타 간이',
//   '기타 외국',
// ];

// export const SearchBar = () => {
//   const [keyword, setKeyword] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
//   const {
//     setRestaurants,
//     setCenter,
//     setSelectedRestaurant,
//     myLocation,
//     setMyLocation,
//     showWish,
//     setShowWish,
//   } = useMapStore();
//   const { wishList } = useWishStore();
//   const { toast, showToast, hideToast } = useToast();

//   useEffect(() => {
//     if (showWish) {
//       if (wishList.length === 0) {
//         setShowWish(false);
//         setRestaurants([]);
//       } else {
//         setRestaurants(wishList);
//       }
//     }
//   }, [wishList, showWish]);

//   const handleWishToggle = () => {
//     if (!showWish) {
//       // 활성화 시 찜한 식당을 지도에 표시
//       if (wishList.length === 0) {
//         showToast('찜한 식당이 없습니다.', 'warning');
//         return;
//       }
//       setRestaurants(wishList);
//       setSelectedRestaurant(null);

//       if (myLocation) {
//         const closest = wishList.reduce((prev, curr) =>
//           distanceKm(curr, myLocation) < distanceKm(prev, myLocation) ? curr : prev,
//         );
//         setCenter(closest.lat, closest.lng);
//       } else {
//         setCenter(wishList[0].lat, wishList[0].lng);
//       }
//     } else {
//       setRestaurants([]);
//       setSelectedRestaurant(null);
//     }
//     setShowWish(!showWish);
//   };

//   const search = async (kw: string, category?: string) => {
//     setIsLoading(true);
//     setShowWish(false); // 검색하면 찜 모드 해제
//     try {
//       const list = await restaurantApi.searchAll(kw, category);

//       const mapped = list
//         .map((r: RestaurantMapResponse) => ({
//           id: r.restaurantId,
//           name: r.name,
//           category: r.categoryMain,
//           lat: r.latitude,
//           lng: r.longitude,
//           address: r.roadAddress,
//           businessHours: '',
//         }))
//         .filter((r) => isInKorea(r.lat, r.lng));

//       if (mapped.length === 0) {
//         showToast('검색 결과가 없습니다.', 'warning');
//         return;
//       }

//       setRestaurants(mapped);
//       setSelectedRestaurant(null);

//       let loc = myLocation;
//       if (!loc) {
//         loc = await getCurrentLocation();
//         if (loc) setMyLocation(loc.lat, loc.lng);
//       }

//       if (loc) {
//         const me = loc;
//         const closest = mapped.reduce((prev, curr) =>
//           distanceKm(curr, me) < distanceKm(prev, me) ? curr : prev,
//         );
//         setCenter(closest.lat, closest.lng);
//       } else {
//         setCenter(mapped[0].lat, mapped[0].lng);
//       }
//     } catch {
//       showToast('검색 중 오류가 발생했습니다.', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSearch = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!keyword.trim() && !selectedCategory) return;
//     await search(keyword, selectedCategory ?? undefined);
//   };

//   const handleCategory = async (category: string) => {
//     if (selectedCategory === category) {
//       setSelectedCategory(null);
//     } else {
//       setSelectedCategory(category);
//       await search(keyword, category);
//     }
//   };

//   return (
//     <div className="flex w-full flex-col gap-2">
//       {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

//       <form
//         onSubmit={handleSearch}
//         className="bg-surface border-border flex overflow-hidden rounded-lg border shadow-sm"
//       >
//         <input
//           type="text"
//           value={keyword}
//           onChange={(e) => setKeyword(e.target.value)}
//           placeholder="식당 이름이나 카테고리 검색"
//           className="text-text placeholder:text-text-muted flex-1 bg-transparent px-3 py-3 text-[14px] font-normal outline-none sm:py-2.5"
//         />

//         {/* 찜한 식당 토글 버튼 */}
//         <button
//           type="button"
//           onClick={handleWishToggle}
//           className={`flex items-center justify-center px-3 transition-colors ${
//             showWish ? 'text-red-500' : 'text-text-muted hover:text-red-400'
//           }`}
//         >
//           <Heart className={`h-5 w-5 ${showWish ? 'fill-red-500' : ''}`} />
//         </button>

//         <button
//           type="submit"
//           disabled={isLoading}
//           className="bg-primary hover:bg-primary-hover flex items-center justify-center px-4 text-white transition-colors disabled:opacity-50"
//         >
//           {isLoading ? (
//             <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
//           ) : (
//             <Search className="h-4 w-4" />
//           )}
//         </button>
//       </form>

//       <div className="bg-surface/90 border-border flex justify-center gap-1.5 rounded-xl border px-2 py-1.5 shadow-sm backdrop-blur-sm">
//         {MAIN_CATEGORIES.map((category) => (
//           <button
//             key={category}
//             onClick={() => handleCategory(category)}
//             className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
//               selectedCategory === category
//                 ? 'bg-primary border-primary text-white'
//                 : 'bg-surface border-border text-text-muted hover:border-primary hover:text-primary'
//             }`}
//           >
//             {category}
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// };

import { useState, useEffect } from 'react';
import { useMapStore } from '../store/useMapStore';
import { restaurantApi } from '../api/restaurantAPI';
import { Search, Heart } from 'lucide-react';
import type { RestaurantMapResponse } from '@/shared/types/restaurant';
import { Toast } from '@/shared/components/Toast';
import { useToast } from '@/shared/hooks/useToast';
import { getCurrentLocation, distanceKm, isInKorea } from '@/shared/lib/geo';
import { useWishStore } from '../store/useWishStore';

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

// 검색 반경 설정 (예: 5km)
const SEARCH_RADIUS_KM = 10;

export const SearchBar = () => {
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const {
    setRestaurants,
    setCenter,
    setSelectedRestaurant,
    myLocation,
    setMyLocation,
    showWish,
    setShowWish,
  } = useMapStore();

  const { wishList } = useWishStore();
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    if (showWish) {
      if (wishList.length === 0) {
        setShowWish(false);
        setRestaurants([]);
      } else {
        setRestaurants(wishList);
      }
    }
  }, [wishList, showWish, setRestaurants, setShowWish]);

  const handleWishToggle = () => {
    if (!showWish) {
      if (wishList.length === 0) {
        showToast('찜한 식당이 없습니다.', 'warning');
        return;
      }
      setRestaurants(wishList);
      setSelectedRestaurant(null);

      if (myLocation) {
        const closest = wishList.reduce((prev, curr) =>
          distanceKm(curr, myLocation) < distanceKm(prev, myLocation) ? curr : prev,
        );
        setCenter(closest.lat, closest.lng);
      } else {
        setCenter(wishList[0].lat, wishList[0].lng);
      }
    } else {
      setRestaurants([]);
      setSelectedRestaurant(null);
    }
    setShowWish(!showWish);
  };

  const search = async (kw: string, category?: string) => {
    setIsLoading(true);
    setShowWish(false);

    try {
      // 1. 현재 위치 먼저 확보 (검색 기준점이 필요하므로)
      let loc = myLocation;
      if (!loc) {
        loc = await getCurrentLocation();
        if (loc) {
          setMyLocation(loc.lat, loc.lng);
        } else {
          showToast('위치 정보를 가져올 수 없어 검색이 제한됩니다.', 'error');
          setIsLoading(false);
          return;
        }
      }

      // 2. 내 위치 반경 기준으로 데이터 호출 (갯수 제한 없음)
      const list = await restaurantApi.searchNearby(
        loc.lat,
        loc.lng,
        SEARCH_RADIUS_KM,
        kw,
        category,
      );

      const mapped = list
        .map((r: RestaurantMapResponse) => ({
          id: r.restaurantId,
          name: r.name,
          category: r.categoryMain,
          lat: r.latitude,
          lng: r.longitude,
          address: r.roadAddress,
          businessHours: '',
        }))
        .filter((r) => isInKorea(r.lat, r.lng));

      if (mapped.length === 0) {
        showToast('주변에 검색 결과가 없습니다.', 'warning');
        setRestaurants([]);
        return;
      }

      setRestaurants(mapped);
      setSelectedRestaurant(null);

      // 3. 검색된 결과 중 내 위치와 가장 가까운 식당으로 지도 중심 이동
      const closest = mapped.reduce((prev, curr) =>
        distanceKm(curr, loc!) < distanceKm(prev, loc!) ? curr : prev,
      );
      setCenter(closest.lat, closest.lng);
    } catch (error) {
      showToast('검색 중 오류가 발생했습니다.', 'error');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() && !selectedCategory) return;
    await search(keyword, selectedCategory ?? undefined);
  };

  const handleCategory = async (category: string) => {
    if (selectedCategory === category) {
      // 카테고리 해제 시
      setSelectedCategory(null);
      if (keyword.trim()) {
        await search(keyword, undefined);
      } else {
        setRestaurants([]);
      }
    } else {
      // 새로운 카테고리 선택 시 (기존 버그 수정: 첫 번째 인자에 keyword 전달)
      setSelectedCategory(category);
      await search(keyword, category);
    }
  };

  return (
    <div className="flex w-full flex-col gap-2">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <form
        onSubmit={handleSearch}
        className="bg-surface border-border flex overflow-hidden rounded-lg border shadow-sm"
      >
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="식당 이름이나 카테고리 검색"
          className="text-text placeholder:text-text-muted flex-1 bg-transparent px-3 py-3 text-[14px] font-normal outline-none sm:py-2.5"
        />

        <button
          type="button"
          onClick={handleWishToggle}
          className={`flex items-center justify-center px-3 transition-colors ${
            showWish ? 'text-red-500' : 'text-text-muted hover:text-red-400'
          }`}
        >
          <Heart className={`h-5 w-5 ${showWish ? 'fill-red-500' : ''}`} />
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-primary hover:bg-primary-hover flex items-center justify-center px-4 text-white transition-colors disabled:opacity-50"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </button>
      </form>

      <div className="bg-surface/90 border-border flex justify-center gap-1.5 rounded-xl border px-2 py-1.5 shadow-sm backdrop-blur-sm">
        {MAIN_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => handleCategory(category)}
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
    </div>
  );
};
