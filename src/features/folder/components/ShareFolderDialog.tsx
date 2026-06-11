// 폴더 공유 모달 — shareToken으로 프론트 공유 링크 구성·클립보드 복사·QR 코드
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderName: string;
  shareToken?: string;
}

export function ShareFolderDialog({ open, onOpenChange, folderName, shareToken }: Props) {
  const [copied, setCopied] = useState(false);

  // 공유 링크 구성 지점: sync가 내려준 shareToken을 프론트 공유 라우트(/share/:token)에 결합
  const url = shareToken ? `${window.location.origin}/share/${shareToken}` : '';

  const handleCopy = async () => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>폴더 공유</DialogTitle>
          <DialogDescription className="text-muted-foreground text-xs">
            URL을 아는 누구나 열람 가능합니다 (퍼블릭).
          </DialogDescription>
        </DialogHeader>

        <p className="text-foreground truncate text-sm font-medium">{folderName}</p>

        {!url ? (
          <p className="text-muted-foreground text-sm">공유 링크가 아직 생성되지 않았습니다.</p>
        ) : (
          <div className="flex flex-col items-center gap-4">
            {/* URL 입력 + 복사 버튼 */}
            <div className="flex w-full gap-2">
              <Input value={url} readOnly className="text-xs" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="URL 복사"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4" style={{ color: 'var(--color-success)' }} />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* QR 코드 — 공유 링크를 클라이언트에서 렌더 */}
            <div className="border-border rounded-lg border p-3">
              <QRCodeSVG value={url} size={160} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
