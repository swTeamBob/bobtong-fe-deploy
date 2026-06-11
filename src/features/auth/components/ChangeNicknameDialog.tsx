// 마이페이지 닉네임 변경 다이얼로그 — 새 닉네임 입력 폼 (회원가입 닉네임 규칙 재사용)
// 제출(PATCH)·store 갱신은 부모(MyPage)가 소유하고 props로 주입 (ChangePasswordDialog와 동일 패턴)
import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';

import {
  changeNicknameSchema,
  type ChangeNicknameValues,
} from '@/features/auth/schemas/changeNicknameSchema';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentNickname: string;
  isSubmitting: boolean;
  // 객체로 받아 같은 메시지의 연속 중복 실패도 매번 필드에 재적용 (SignupPage와 동일 패턴)
  fieldError: { message: string } | null;
  submitError: string | null;
  onSubmit: (nickname: string) => void;
}

export function ChangeNicknameDialog({
  open,
  onOpenChange,
  currentNickname,
  isSubmitting,
  fieldError,
  submitError,
  onSubmit,
}: Props) {
  const form = useForm<ChangeNicknameValues>({
    resolver: zodResolver(changeNicknameSchema),
    mode: 'onTouched',
    defaultValues: { nickname: currentNickname },
  });

  // 열릴 때마다 현재 닉네임으로 prefill (재오픈 시 깨끗한 상태)
  useEffect(() => {
    if (open) form.reset({ nickname: currentNickname });
  }, [open, currentNickname, form]);

  // BE 중복 에러 → 닉네임 필드에 표시 (SignupPage와 동일 패턴)
  useEffect(() => {
    if (fieldError) {
      form.setError('nickname', { type: 'duplicate', message: fieldError.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldError]);

  const watched = useWatch({ control: form.control, name: 'nickname' });
  const isUnchanged = (watched ?? '').trim() === currentNickname;

  const handleSubmit = (values: ChangeNicknameValues) => {
    onSubmit(values.nickname.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>닉네임 변경</DialogTitle>
          <DialogDescription>새로 사용할 닉네임을 입력하세요.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            {submitError && (
              <Alert variant="destructive">
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="nickname"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 닉네임</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="2~20자"
                      autoComplete="off"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        // 입력 바꾸면 이전 서버 에러 제거
                        form.clearErrors('nickname');
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                  {isUnchanged && !form.formState.errors.nickname && (
                    <p className="text-muted-foreground text-xs">현재 닉네임과 동일합니다.</p>
                  )}
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isSubmitting || isUnchanged}>
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  변경 중...
                </>
              ) : (
                '닉네임 변경'
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
