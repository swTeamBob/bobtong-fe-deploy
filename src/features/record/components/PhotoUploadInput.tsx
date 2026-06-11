// 사진 업로드 위젯 — 최대 3장(BE 제한), JPG/PNG, 자동 압축 + 용량 경고
import { useRef, useState } from 'react';
import { X } from 'lucide-react';

import { compressImage } from '@/shared/utils/compressImage';

const MAX_FILES = 3; // BE 사진 최대 3장 제한
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB — 압축 후 하드 리밋
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024; // 20MB — 압축 시도 없이 거부
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

// File 참조 단위로 objectUrl을 캐싱 — WeakMap이라 File GC 시 자동 해제
const fileUrlCache = new WeakMap<File, string>();

// 압축이 적용된 파일을 추적 — 배지 표시용
const compressedSet = new WeakSet<File>();

function getObjectUrl(file: File): string {
  if (!fileUrlCache.has(file)) {
    fileUrlCache.set(file, URL.createObjectURL(file));
  }
  return fileUrlCache.get(file)!;
}

interface Props {
  value: File[];
  onChange: (files: File[]) => void;
}

export function PhotoUploadInput({ value, onChange }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [compressingCount, setCompressingCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isCompressing = compressingCount > 0;

  // value로부터 URL 파생 — 모듈 레벨 캐시 사용이므로 ref/state 불필요
  const currentUrls = value.map((file) => ({ file, url: getObjectUrl(file) }));

  const handleFiles = async (incoming: FileList | null) => {
    if (!incoming) return;
    setError(null);

    const candidates = Array.from(incoming);
    const remaining = MAX_FILES - value.length;

    if (candidates.length > remaining) {
      setError(`사진은 최대 ${MAX_FILES}장까지 첨부할 수 있습니다.`);
      return;
    }

    // 1단계 검증: 타입 + 원본 크기 하드 리밋
    for (const file of candidates) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('JPG 또는 PNG 파일만 첨부할 수 있습니다.');
        return;
      }
      if (file.size > MAX_ORIGINAL_BYTES) {
        setError('사진이 너무 커요. 더 작은 사진을 올려주세요.');
        return;
      }
    }

    // 2단계: 비동기 압축 (처리 중 상태 표시)
    setCompressingCount(candidates.length);

    try {
      const results = await Promise.all(
        candidates.map(async (file) => {
          const compressed = await compressImage(file);
          const wasCompressed = compressed !== file && compressed.size < file.size;
          return { compressed, wasCompressed, tooLarge: compressed.size > MAX_SIZE_BYTES };
        }),
      );

      const accepted: File[] = [];
      const rejectedCount = results.filter((r) => r.tooLarge).length;

      for (const { compressed, wasCompressed, tooLarge } of results) {
        if (tooLarge) continue;
        if (wasCompressed) compressedSet.add(compressed);
        accepted.push(compressed);
      }

      if (rejectedCount > 0) {
        setError(`${rejectedCount}개 파일은 압축 후에도 5MB를 초과해 제외되었습니다.`);
      }

      if (accepted.length > 0) {
        onChange([...value, ...accepted]);
      }
    } finally {
      setCompressingCount(0);
    }
  };

  const handleRemove = (index: number) => {
    const removed = value[index];
    const url = fileUrlCache.get(removed);
    if (url) URL.revokeObjectURL(url);
    onChange(value.filter((_, i) => i !== index));
  };

  const isFull = value.length >= MAX_FILES;

  return (
    <div className="flex flex-col gap-2">
      {(currentUrls.length > 0 || isCompressing) && (
        <div className="flex flex-wrap gap-2">
          {/* 기존 미리보기 */}
          {currentUrls.map(({ file, url }, i) => (
            <div key={url} className="relative h-20 w-20">
              <img
                src={url}
                alt={`미리보기 ${i + 1}`}
                className="border-border h-20 w-20 rounded-md border object-cover"
              />
              {compressedSet.has(file) && (
                <span className="bg-muted text-muted-foreground absolute bottom-0.5 left-0.5 rounded px-1 text-[9px] leading-tight">
                  압축
                </span>
              )}
              <button
                type="button"
                aria-label={`${file.name} 삭제`}
                onClick={() => handleRemove(i)}
                className="bg-text absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

          {/* 처리 중 플레이스홀더 */}
          {Array.from({ length: compressingCount }).map((_, i) => (
            <div
              key={`pending-${i}`}
              className="border-border bg-muted text-muted-foreground flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-md border text-[10px]"
            >
              <span className="animate-pulse">처리 중…</span>
            </div>
          ))}
        </div>
      )}

      {/* 추가 버튼 — 5장 차면 숨김, 처리 중엔 비활성 */}
      {!isFull && (
        <button
          type="button"
          disabled={isCompressing}
          onClick={() => inputRef.current?.click()}
          className="border-border text-muted-foreground hover:border-primary hover:text-primary flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-lg leading-none">+</span>
          <span>사진 추가</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
        onClick={(e) => {
          (e.target as HTMLInputElement).value = '';
        }}
      />

      {error && <p className="text-destructive text-xs">{error}</p>}
      <p className="text-muted-foreground text-xs">
        {value.length}/{MAX_FILES}장 · JPG/PNG · 자동 압축 적용
      </p>
    </div>
  );
}
