// 기록을 폴더에 추가하는 다이얼로그 — 체크 선택 후 일괄 추가
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useMyRecords } from '@/features/record/hooks';
import { useAddRecordToFolder } from '../hooks/useFolderQueries';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderId: string;
  existingRecordIds: string[];
}

export function AddRecordDialog({ open, onOpenChange, folderId, existingRecordIds }: Props) {
  const { data: allRecords = [] } = useMyRecords();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const addRecord = useAddRecordToFolder();

  const toggle = (recordId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(recordId)) {
        next.delete(recordId);
      } else {
        next.add(recordId);
      }
      return next;
    });
  };

  const handleAdd = async () => {
    const toAdd = [...selected].filter((id) => !existingRecordIds.includes(id));
    // 순차 추가 — 각 요청이 store를 업데이트하므로 순서 보장
    for (const recordId of toAdd) {
      await addRecord.mutateAsync({ folderId, recordId });
    }
    setSelected(new Set());
    onOpenChange(false);
  };

  const hasNew = [...selected].some((id) => !existingRecordIds.includes(id));

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) setSelected(new Set());
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>기록 담기</DialogTitle>
        </DialogHeader>

        <div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
          {allRecords.map((r) => {
            const already = existingRecordIds.includes(r.id);
            const checked = selected.has(r.id);

            return (
              <label
                key={r.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                  already ? 'opacity-40' : 'hover:bg-surface'
                }`}
              >
                <input
                  type="checkbox"
                  checked={already || checked}
                  disabled={already}
                  onChange={() => toggle(r.id)}
                  className="accent-primary h-4 w-4"
                />
                <div className="min-w-0 flex-1 flex-col">
                  <span className="text-foreground block truncate text-sm">{r.restaurantName}</span>
                  {r.rating !== undefined && (
                    <span className="text-muted-foreground text-xs">★ {r.rating.toFixed(1)}</span>
                  )}
                </div>
                {already && (
                  <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                    이미 추가됨
                  </span>
                )}
              </label>
            );
          })}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button type="button" disabled={!hasNew || addRecord.isPending} onClick={handleAdd}>
            {addRecord.isPending ? (
              <>
                <Loader2 className="animate-spin" />
                추가 중...
              </>
            ) : (
              `담기 (${[...selected].filter((id) => !existingRecordIds.includes(id)).length})`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
