// 회원가입 화면 — Phase 1.4.5-step2: useSignupMutation 패턴 도입, Alert UI
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Loader2, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';

import { AUTH_QUESTIONS } from '@/features/auth/constants/authQuestions';
import { useSignupMutation } from '@/features/auth/hooks/useSignupMutation';
import { signupSchema, type SignupFormValues } from '@/features/auth/schemas/signupSchema';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const signupMutation = useSignupMutation();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
    defaultValues: {
      userId: '',
      password: '',
      passwordConfirm: '',
      nickname: '',
      authQuestion: undefined,
      authAnswer: '',
    },
  });

  const watchedPassword = useWatch({ control: form.control, name: 'password' });
  const watchedPasswordConfirm = useWatch({ control: form.control, name: 'passwordConfirm' });

  // 비밀번호 확인 일치 검사 — password가 변경될 때 이미 touched된 passwordConfirm 재검증
  // form 메서드(trigger, getFieldState 등)는 useRef 기반으로 안정적 — deps에서 제외
  useEffect(() => {
    if (!form.getFieldState('passwordConfirm').isTouched) return;
    void (async () => {
      await form.trigger('passwordConfirm');
      if (!form.getFieldState('passwordConfirm').error) {
        const confirm = form.getValues('passwordConfirm');
        if (confirm && confirm !== watchedPassword) {
          form.setError('passwordConfirm', {
            type: 'manual',
            message: '비밀번호가 일치하지 않습니다',
          });
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedPassword, watchedPasswordConfirm]);

  // BE 중복 에러 → 해당 필드에 에러 표시
  useEffect(() => {
    if (signupMutation.fieldError) {
      form.setError(signupMutation.fieldError.field, {
        type: 'duplicate',
        message: signupMutation.fieldError.message,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signupMutation.fieldError]);

  const onValid = (values: SignupFormValues) => {
    signupMutation.mutate({
      userId: values.userId,
      password: values.password,
      nickname: values.nickname,
      authQuestion: values.authQuestion,
      authAnswer: values.authAnswer,
    });
  };

  return (
    <div className="bg-surface flex min-h-screen items-center justify-center px-4 py-8">
      <Card className="w-full max-w-80 py-0 sm:max-w-90">
        <CardContent className="flex flex-col gap-6 px-6 py-8 sm:px-9 sm:py-10">
          {/* 로고 + 환영 메시지 */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl">
              <Utensils className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-foreground text-[20px] leading-snug font-medium">
                밥통에 처음 오셨군요
              </p>
              <p className="text-muted-foreground text-[13px]">맛집 기록을 시작해보세요</p>
            </div>
          </div>

          {/* 카드 상단 에러 Alert (네트워크/서버/기타 에러) */}
          {signupMutation.displayError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{signupMutation.displayError}</AlertDescription>
            </Alert>
          )}

          {/* 입력 폼 */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onValid)}>
              <div className="flex flex-col gap-3.5">
                {/* 아이디 */}
                <FormField
                  control={form.control}
                  name="userId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>아이디</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="아이디를 입력하세요"
                          autoComplete="username"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            form.clearErrors('userId');
                            signupMutation.reset();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 비밀번호 */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀번호</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="비밀번호를 입력하세요"
                            autoComplete="new-password"
                            className="pr-10"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              signupMutation.reset();
                            }}
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                          >
                            {showPassword ? (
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

                {/* 비밀번호 확인 */}
                <FormField
                  control={form.control}
                  name="passwordConfirm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀번호 확인</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPasswordConfirm ? 'text' : 'password'}
                            placeholder="비밀번호를 다시 입력하세요"
                            autoComplete="new-password"
                            className="pr-10"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              signupMutation.reset();
                            }}
                            onBlur={() => {
                              field.onBlur();
                              // resolver(microtask)가 완료된 뒤 macrotask로 실행 — 레이스 컨디션 방지
                              setTimeout(() => {
                                if (!form.getFieldState('passwordConfirm').error) {
                                  const confirm = form.getValues('passwordConfirm');
                                  if (confirm && confirm !== form.getValues('password')) {
                                    form.setError('passwordConfirm', {
                                      type: 'manual',
                                      message: '비밀번호가 일치하지 않습니다',
                                    });
                                  }
                                }
                              }, 0);
                            }}
                          />
                          <button
                            type="button"
                            aria-label={
                              showPasswordConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'
                            }
                            onClick={() => setShowPasswordConfirm((prev) => !prev)}
                            className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                          >
                            {showPasswordConfirm ? (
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

                {/* 닉네임 */}
                <FormField
                  control={form.control}
                  name="nickname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>닉네임</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="닉네임을 입력하세요"
                          autoComplete="nickname"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            form.clearErrors('nickname');
                            signupMutation.reset();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 본인확인 질문 — 드롭다운 */}
                <FormField
                  control={form.control}
                  name="authQuestion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>본인확인 질문</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          field.onChange(v);
                          signupMutation.reset();
                        }}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="질문을 선택해주세요" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {AUTH_QUESTIONS.map((q) => (
                            <SelectItem key={q} value={q}>
                              {q}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 본인확인 답변 */}
                <FormField
                  control={form.control}
                  name="authAnswer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>답변</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="답변을 입력하세요"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            signupMutation.reset();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* 회원가입 버튼 — 필드 섹션과 24px 간격 */}
              <Button type="submit" className="mt-6 w-full" disabled={signupMutation.isPending}>
                {signupMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    회원가입 중...
                  </>
                ) : (
                  '회원가입'
                )}
              </Button>
            </form>
          </Form>

          {/* 로그인 링크 — CardContent gap-6으로 버튼과 24px 간격 확보 */}
          <p className="text-muted-foreground text-center text-xs">
            이미 계정이 있으신가요?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              로그인
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
