// 식당 검색 자동완성 필드 — debounce 150ms, 포커스 시 기본 추천, 로딩 표시
import { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';

import { restaurantApi } from '@/features/restaurant/api/restaurantApi';
import type { Restaurant } from '@/features/restaurant/types/restaurant.types';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

// 검색 DB에 없는 식당을 직접 입력했을 때 쓰는 센티넬 id (BE 미전송, FE 검증 통과용)
export const MANUAL_RESTAURANT_ID = 'manual';

export interface SelectedRestaurant {
  restaurantId: string;
  restaurantName: string; // display용 (name + branchName 합친 것)
  name: string; // BE 전송용 식당명
  branchName: string; // BE 전송용 지점명
  roadAddress: string; // BE 전송용 도로명주소
  isManual?: boolean; // 직접 입력 항목 표시용
}

interface Props {
  value: SelectedRestaurant | null;
  onChange: (value: SelectedRestaurant | null) => void;
}

export function RestaurantSearchField({ value, onChange }: Props) {
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  // 기본 추천 로드 취소 플래그
  const defaultCancelRef = useRef(false);

  // 검색 / 직접 입력 모드 토글 + 직접 입력 필드
  const [mode, setMode] = useState<'search' | 'manual'>('search');
  const [manualName, setManualName] = useState('');
  const [manualRoad, setManualRoad] = useState('');
  const [manualBranch, setManualBranch] = useState('');

  // 입력 변경 핸들러 — 빈 값 시 searchQuery만 초기화, 결과는 유지(깜빡임 방지)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (!val.trim()) {
      setSearchQuery('');
    }
  };

  // 포커스 시 빈 검색어면 기본 추천 5개 로드
  const handleFocus = () => {
    if (inputValue.trim()) {
      if (results.length > 0) setIsOpen(true);
      return;
    }
    if (results.length > 0) {
      setIsOpen(true);
      return;
    }

    defaultCancelRef.current = false;
    setIsLoading(true);

    restaurantApi
      .searchRestaurants('', 0, 5)
      .then((found) => {
        if (defaultCancelRef.current) return;
        setResults(found);
        setIsOpen(found.length > 0);
        setActiveIndex(-1);
      })
      .catch(() => {
        /* 기본 추천 실패 시 조용히 무시 */
      })
      .finally(() => {
        if (!defaultCancelRef.current) setIsLoading(false);
      });
  };

  // debounce 150ms 후 searchQuery 업데이트
  useEffect(() => {
    if (!inputValue.trim()) return;
    const timer = setTimeout(() => setSearchQuery(inputValue), 150);
    return () => clearTimeout(timer);
  }, [inputValue]);

  // 실제 검색 — 로딩 표시, 직전 결과 유지(깜빡임 방지)
  useEffect(() => {
    if (!searchQuery.trim()) return;
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        const found = await restaurantApi.searchRestaurants(searchQuery);
        if (!cancelled) {
          setResults(found);
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  // 컨테이너 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        defaultCancelRef.current = true;
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (r: Restaurant) => {
    onChange({
      restaurantId: r.restaurantId,
      restaurantName: r.branchName ? `${r.name} ${r.branchName}` : r.name,
      name: r.name,
      branchName: r.branchName ?? '',
      roadAddress: r.roadAddress,
    });
    setInputValue('');
    setResults([]);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0) handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // 직접 입력 확정 — 식당명·도로명주소 필수, 부모에 manual 식당으로 전달
  const handleManualConfirm = () => {
    const name = manualName.trim();
    const road = manualRoad.trim();
    const branch = manualBranch.trim();
    if (!name || !road) return; // 버튼 disabled로도 막지만 방어
    onChange({
      restaurantId: MANUAL_RESTAURANT_ID,
      restaurantName: branch ? `${name} ${branch}` : name,
      name,
      branchName: branch,
      roadAddress: road,
      isManual: true,
    });
    setManualName('');
    setManualRoad('');
    setManualBranch('');
  };

  const toggleCls = (active: boolean) =>
    `rounded-full border px-3 py-0.5 text-xs transition-colors ${
      active
        ? 'bg-primary border-primary text-white'
        : 'border-border text-muted-foreground hover:border-primary'
    }`;

  // 식당이 선택된 상태 — 칩 표시
  if (value) {
    return (
      <div className="border-input flex items-center justify-between gap-2 rounded-lg border bg-transparent px-3 py-2 text-sm">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-foreground truncate font-medium">{value.restaurantName}</span>
          {value.roadAddress && (
            <span className="text-muted-foreground truncate text-xs">
              📍 {value.roadAddress}
              {value.isManual ? ' · 직접 입력' : ''}
            </span>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              setResults([]);
              onChange(null);
            }}
            className="text-muted-foreground hover:text-foreground text-xs transition-colors"
          >
            변경
          </button>
          <button
            type="button"
            aria-label="선택 해제"
            onClick={() => onChange(null)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // 미선택 상태 — 검색 / 직접 입력 토글
  return (
    <div ref={containerRef} className="relative flex flex-col gap-2">
      {/* 모드 토글 */}
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setMode('search')}
          className={toggleCls(mode === 'search')}
        >
          검색
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={toggleCls(mode === 'manual')}
        >
          직접 입력
        </button>
      </div>

      {mode === 'manual' ? (
        // 직접 입력 — 검색 DB에 없는 식당 (식당명·도로명주소 필수)
        <div className="flex flex-col gap-2">
          <Input
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="식당명 (필수)"
            autoComplete="off"
          />
          <Input
            value={manualRoad}
            onChange={(e) => setManualRoad(e.target.value)}
            placeholder="도로명주소 (필수)"
            autoComplete="off"
          />
          <Input
            value={manualBranch}
            onChange={(e) => setManualBranch(e.target.value)}
            placeholder="지점명 (선택)"
            autoComplete="off"
          />
          <p className="text-muted-foreground text-xs">
            검색에 없는 식당은 직접 입력하세요. 도로명주소는 저장에 필요합니다.
          </p>
          <Button
            type="button"
            size="sm"
            className="w-full"
            disabled={!manualName.trim() || !manualRoad.trim()}
            onClick={handleManualConfirm}
          >
            이 식당으로 선택
          </Button>
        </div>
      ) : (
        // 검색 입력
        <div className="relative">
          <div className="relative">
            <Input
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              placeholder="식당 이름·카테고리·지역으로 검색"
              autoComplete="off"
            />
            {isLoading && (
              <Loader2 className="text-muted-foreground absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin" />
            )}
          </div>

          {isOpen && (
            <ul
              role="listbox"
              className="border-border bg-card absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-lg border shadow-md"
            >
              {results.length === 0 && !isLoading ? (
                <li className="text-muted-foreground px-3 py-2 text-sm">검색 결과가 없습니다.</li>
              ) : (
                results.map((r, i) => (
                  <li
                    key={r.restaurantId}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseDown={() => handleSelect(r)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex cursor-pointer flex-col gap-0.5 px-3 py-2 text-sm transition-colors ${
                      i === activeIndex ? 'bg-muted' : 'hover:bg-muted'
                    }`}
                  >
                    <span className="text-foreground font-medium">
                      {r.name}
                      {r.branchName ? ` ${r.branchName}` : ''}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {r.categorySub} · {r.roadAddress}
                    </span>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
