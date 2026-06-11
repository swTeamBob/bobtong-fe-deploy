// 회원 탈퇴 확인 다이얼로그 — 경고 문구 + 비밀번호 입력 후 onConfirm 호출
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (password: string) => void;
  isPending: boolean;
  error: string | null;
}

export function DeleteAccountDialog({ open, onOpenChange, onConfirm, isPending, error }: Props) {
  const [password, setPassword] = useState('');

  // 닫힐 때 입력값 초기화 (재오픈 시 깨끗한 상태)
  const handleOpenChange = (next: boolean) => {
    if (!next) setPassword('');
    onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>회원 탈퇴</AlertDialogTitle>
          <AlertDialogDescription>
            탈퇴 시 모든 기록·폴더가 삭제되며 복구할 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <Input
            type="password"
            placeholder="비밀번호를 입력하세요"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isPending}
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          {/* AlertDialogAction은 자동 close되므로, 비동기 실패 시 유지 위해 일반 Button 사용 */}
          <Button
            variant="destructive"
            disabled={!password.trim() || isPending}
            onClick={() => onConfirm(password)}
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" />
                탈퇴 중...
              </>
            ) : (
              '탈퇴'
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
