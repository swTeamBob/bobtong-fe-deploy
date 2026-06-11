// 로그인 화면 — Phase 1.3.5: 로그인 실패 에러 배너 표시
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Utensils } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useLoginMutation } from '@/features/auth/hooks/useLoginMutation';
import { LoginFormSchema, type LoginFormValues } from '@/features/auth/schemas/loginSchema';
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

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLoginMutation();
  const location = useLocation();
  const successMessage = (location.state as { message?: string } | null)?.message;

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: { userId: '', password: '' },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate({ userId: values.userId, password: values.password });
  };

  return (
    <div className="bg-surface flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-90 py-0">
        <CardContent className="flex flex-col gap-6 px-6 py-8 sm:px-9 sm:py-10">
          {/* 로고 영역 */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl">
              <Utensils className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-foreground text-[20px] leading-snug font-medium">
                밥통에 오신 것을 환영합니다
              </p>
              <p className="text-muted-foreground text-[13px]">내가 다녀온 맛집을 기록하세요</p>
            </div>
          </div>

          {/* 비밀번호 변경 성공 안내 (forgot-password에서 navigate state로 전달) */}
          {successMessage && (
            <Alert className="border-success bg-success-bg">
              <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--color-success)' }} />
              <AlertDescription style={{ color: 'var(--color-success)' }}>
                {successMessage}
              </AlertDescription>
            </Alert>
          )}

          {/* 로그인 실패 에러 배너 */}
          {loginMutation.displayError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-destructive">
                {loginMutation.displayError}
              </AlertDescription>
            </Alert>
          )}

          {/* 입력 폼 */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
                          if (loginMutation.isError) loginMutation.reset();
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                          autoComplete="current-password"
                          className="pr-10"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            if (loginMutation.isError) loginMutation.reset();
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

              <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    로그인 중...
                  </>
                ) : (
                  '로그인'
                )}
              </Button>
            </form>
          </Form>

          <div className="flex items-center justify-center gap-3">
            <Link to="/forgot-password" className="text-muted-foreground text-xs hover:underline">
              비밀번호 찾기
            </Link>
            <span className="text-muted-foreground text-xs">·</span>
            <Link to="/signup" className="text-primary text-xs font-medium hover:underline">
              회원가입
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
