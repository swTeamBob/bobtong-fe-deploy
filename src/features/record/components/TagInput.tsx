// 태그 입력 위젯 — Enter로 칩 추가, X로 삭제, 최대 10개/각 1~20자
import { useState } from 'react';
import { X } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ value, onChange }: Props) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();

    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_TAG_LENGTH) return;
    if (value.includes(trimmed)) {
      setInputValue('');
      return;
    }
    if (value.length >= MAX_TAGS) return;

    onChange([...value, trimmed]);
    setInputValue('');
  };

  const handleRemove = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div className="flex flex-col gap-2">
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={value.length >= MAX_TAGS ? `태그 최대 ${MAX_TAGS}개` : 'Enter로 태그 추가'}
        disabled={value.length >= MAX_TAGS}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag}
              className="bg-surface border-border text-foreground flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-sm"
            >
              {tag}
              <button
                type="button"
                aria-label={`${tag} 태그 삭제`}
                onClick={() => handleRemove(tag)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <p className="text-muted-foreground text-xs">
        {value.length}/{MAX_TAGS}개 · 각 최대 {MAX_TAG_LENGTH}자
      </p>
    </div>
  );
}
