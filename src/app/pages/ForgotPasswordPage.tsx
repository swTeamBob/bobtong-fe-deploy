// 비밀번호 찾기 — 3단계 스텝 (공개 라우트, 로그인과 동일한 카드 레이아웃)
// 스텝 간 userId·authAnswer를 컴포넌트 state로 보관 (URL/스토어 노출 방지)
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import { authApi } from '@/features/auth/api/authApi';

import {
  step1Schema,
  step2Schema,
  step3Schema,
  type Step1Values,
  type Step2Values,
  type Step3Values,
} from '@/features/auth/schemas/forgotPasswordSchema';
import { BackHeader } from '@/shared/components';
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

// ── Step 1: 아이디 입력 → 본인확인 질문 조회 ────────────────────────────────

interface Step1Props {
  onNext: (userId: string, authQuestion: string) => void;
}

function Step1Form({ onNext }: Step1Props) {
  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Step1Values>({
    resolver: zodResolver(step1Schema),
    mode: 'onTouched',
    defaultValues: { userId: '' },
  });

  const onSubmit = async (values: Step1Values) => {
    setIsPending(true);
    setServerError(null);
    try {
      const { authQuestion } = await authApi.getPasswordQuestion(values.userId);
      onNext(values.userId, authQuestion);
    } catch (error) {
      const err = error as { status?: number; message?: string };
      if (err.status === 400) {
        form.setError('userId', { message: err.message ?? '존재하지 않는 아이디입니다' });
      } else {
        setServerError(err.message ?? '오류가 발생했습니다. 다시 시도해주세요');
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        <FormField
          control={form.control}
          name="userId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>아이디</FormLabel>
              <FormControl>
                <Input
                  placeholder="가입한 아이디를 입력하세요"
                  autoComplete="username"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    setServerError(null);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              조회 중...
            </>
          ) : (
            '다음'
          )}
        </Button>
      </form>
    </Form>
  );
}

// ── Step 2: 본인확인 질문 표시 + 답변 입력 ────────────────────────────────────

interface Step2Props {
  userId: string;
  authQuestion: string;
  onNext: (authAnswer: string) => void;
}

function Step2Form({ userId, authQuestion, onNext }: Step2Props) {
  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Step2Values>({
    resolver: zodResolver(step2Schema),
    mode: 'onTouched',
    defaultValues: { authAnswer: '' },
  });

  const onSubmit = async (values: Step2Values) => {
    setIsPending(true);
    setServerError(null);
    try {
      await authApi.verifyPasswordAnswer(userId, values.authAnswer);
      onNext(values.authAnswer);
    } catch (error) {
      const err = error as { message?: string };
      form.setError('authAnswer', {
        message: err.message ?? '답변이 일치하지 않습니다',
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        {authQuestion && (
          <div className="bg-muted rounded-lg px-4 py-3">
            <p className="text-muted-foreground mb-0.5 text-xs font-medium">본인확인 질문</p>
            <p className="text-foreground text-sm">{authQuestion}</p>
          </div>
        )}

        <FormField
          control={form.control}
          name="authAnswer"
          render={({ field }) => (
            <FormItem>
              <FormLabel>답변</FormLabel>
              <FormControl>
                <Input
                  placeholder="답변을 입력하세요"
                  autoComplete="off"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    setServerError(null);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              확인 중...
            </>
          ) : (
            '다음'
          )}
        </Button>
      </form>
    </Form>
  );
}

// ── Step 3: 새 비밀번호 + 확인 입력 → 재설정 ──────────────────────────────────

interface Step3Props {
  userId: string;
  authAnswer: string;
}

function Step3Form({ userId, authAnswer }: Step3Props) {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [showPwConfirm, setShowPwConfirm] = useState(false);

  const form = useForm<Step3Values>({
    resolver: zodResolver(step3Schema),
    mode: 'onTouched',
    defaultValues: { newPassword: '', newPasswordConfirm: '' },
  });

  const onSubmit = async (values: Step3Values) => {
    setIsPending(true);
    setServerError(null);
    try {
      await authApi.resetPassword(userId, authAnswer, values.newPassword);
      navigate('/login', {
        replace: true,
        state: { message: '비밀번호가 변경되었습니다' },
      });
    } catch (error) {
      const err = error as { message?: string };
      setServerError(err.message ?? '오류가 발생했습니다. 다시 시도해주세요');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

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
                    onChange={(e) => {
                      field.onChange(e);
                      setServerError(null);
                    }}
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
                    onChange={(e) => {
                      field.onChange(e);
                      setServerError(null);
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPwConfirm ? '비밀번호 확인 숨기기' : '비밀번호 확인 보기'}
                    onClick={() => setShowPwConfirm((v) => !v)}
                    className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                  >
                    {showPwConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              변경 중...
            </>
          ) : (
            '비밀번호 재설정'
          )}
        </Button>
      </form>
    </Form>
  );
}

// ── 페이지 루트 ─────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3;

interface StepData {
  userId: string;
  authQuestion: string;
  authAnswer: string;
}

const STEP_META: Record<Step, { title: string; subtitle: string }> = {
  1: { title: '비밀번호 찾기', subtitle: '가입 시 등록한 아이디를 입력하세요' },
  2: { title: '본인 확인', subtitle: '가입 시 설정한 답변을 입력하세요' },
  3: { title: '새 비밀번호 설정', subtitle: '새로운 비밀번호를 입력하세요' },
};

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [stepData, setStepData] = useState<StepData>({
    userId: '',
    authQuestion: '',
    authAnswer: '',
  });

  const handleBack = () => {
    if (step === 1) {
      navigate('/login', { replace: true });
    } else {
      setStep((s) => (s - 1) as Step);
    }
  };

  const meta = STEP_META[step];

  return (
    <div className="bg-surface flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-90">
        <div className="mb-3">
          <BackHeader label={step === 1 ? '로그인' : '이전'} onBack={handleBack} />
        </div>

        <Card className="w-full py-0">
          <CardContent className="flex flex-col gap-6 px-6 py-8 sm:px-9 sm:py-10">
            {/* 아이콘 + 타이틀 */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-foreground text-[20px] leading-snug font-medium">{meta.title}</p>
                <p className="text-muted-foreground text-[13px]">{meta.subtitle}</p>
              </div>
            </div>

            {step === 1 && (
              <Step1Form
                onNext={(userId, authQuestion) => {
                  setStepData({ userId, authQuestion, authAnswer: '' });
                  setStep(2);
                }}
              />
            )}
            {step === 2 && (
              <Step2Form
                userId={stepData.userId}
                authQuestion={stepData.authQuestion}
                onNext={(authAnswer) => {
                  setStepData((d) => ({ ...d, authAnswer }));
                  setStep(3);
                }}
              />
            )}
            {step === 3 && <Step3Form userId={stepData.userId} authAnswer={stepData.authAnswer} />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
