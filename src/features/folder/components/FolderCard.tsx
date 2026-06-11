// 폴더 목록의 개별 카드 — 폴더명·기록 수·공유/수정/삭제 아이콘
import { Pencil, Share2, Trash2 } from 'lucide-react';

import type { FolderResult } from '../types/folder.types';

interface Props {
  folder: FolderResult;
  onClick: () => void;
  onShare: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function FolderCard({ folder, onClick, onShare, onEdit, onDelete }: Props) {
  return (
    <div
      className="border-border bg-card hover:border-primary/40 flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-colors"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-foreground line-clamp-2 text-sm leading-snug font-medium">
          {folder.folderName}
        </p>
        {/* 아이콘 버튼 — 이벤트 버블링 차단 */}
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            aria-label="폴더 공유"
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="폴더 이름 변경"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="폴더 삭제"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="text-muted-foreground hover:text-destructive rounded p-1 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">기록 {folder.recordIds.length}개</p>
    </div>
  );
}
