// 마이페이지 비밀번호 변경 다이얼로그 — 본인확인 답변 + 새 비밀번호 입력 폼
// 질문 조회/제출(reset 호출)은 부모(MyPage)가 소유하고 props로 주입 (DeleteAccountDialog와 동일한 패턴)
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';

import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '@/features/auth/schemas/changePasswordSchema';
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
  authQuestion: string;
  isQuestionLoading: boolean;
  questionError: string | null;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (values: { authAnswer: string; newPassword: string }) => void;
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
  authQuestion,
  isQuestionLoading,
  questionError,
  isSubmitting,
  submitError,
  onSubmit,
}: Props) {
  const [showPw, setShowPw] = useState(false);
  const [showPwConfirm, setShowPwConfirm] = useState(false);

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { authAnswer: '', newPassword: '', newPasswordConfirm: '' },
  });

  // 닫힐 때 폼·표시상태 초기화 (재오픈 시 깨끗한 상태)
  const handleOpenChange = (next: boolean) => {
    if (!next) {
      form.reset();
      setShowPw(false);
      setShowPwConfirm(false);
    }
    onOpenChange(next);
  };

  const handleSubmit = (values: ChangePasswordValues) => {
    onSubmit({ authAnswer: values.authAnswer, newPassword: values.newPassword });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>비밀번호 변경</DialogTitle>
          <DialogDescription>본인확인 질문에 답하고 새 비밀번호를 설정하세요.</DialogDescription>
        </DialogHeader>

        {/* 본인확인 질문 (부모가 서버에서 조회해 주입) */}
        {isQuestionLoading && (
          <div className="bg-muted text-muted-foreground rounded-lg px-4 py-3 text-sm">
            질문을 불러오는 중...
          </div>
        )}
        {!isQuestionLoading && questionError && (
          <Alert variant="destructive">
            <AlertDescription>{questionError}</AlertDescription>
          </Alert>
        )}
        {!isQuestionLoading && !questionError && authQuestion && (
          <div className="bg-muted rounded-lg px-4 py-3">
            <p className="text-muted-foreground mb-0.5 text-xs font-medium">본인확인 질문</p>
            <p className="text-foreground text-sm">{authQuestion}</p>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            {submitError && (
              <Alert variant="destructive">
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="authAnswer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>본인확인 답변</FormLabel>
                  <FormControl>
                    <Input placeholder="답변을 입력하세요" autoComplete="off" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 비밀번호</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPw ? 'text' : 'password'}
                        placeholder="새 비밀번호를 입력하세요"
                        autoComplete="new-password"
                        className="pr-10"
                        {...field}
                      />
                      <button
                        type="button"
                        aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
                        onClick={() => setShowPw((v) => !v)}
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                      >
                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="newPasswordConfirm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 비밀번호 확인</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPwConfirm ? 'text' : 'password'}
                        placeholder="새 비밀번호를 다시 입력하세요"
                        autoComplete="new-password"
                        className="pr-10"
                        {...field}
                      />
                      <button
                        type="button"
                        aria-label={showPwConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'}
                        onClick={() => setShowPwConfirm((v) => !v)}
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                      >
                        {showPwConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || isQuestionLoading || !!questionError}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  변경 중...
                </>
              ) : (
                '비밀번호 변경'
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
