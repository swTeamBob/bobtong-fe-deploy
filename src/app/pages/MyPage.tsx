// 마이페이지 — store의 사용자 정보 표시 + 닉네임/비밀번호 변경 + 로그아웃 + 회원 탈퇴
import { useMemo, useState } from 'react';
import { CheckCircle2, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api/authApi';
import { ChangeNicknameDialog } from '@/features/auth/components/ChangeNicknameDialog';
import { ChangePasswordDialog } from '@/features/auth/components/ChangePasswordDialog';
import { DeleteAccountDialog } from '@/features/auth/components/DeleteAccountDialog';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';

export default function MyPage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const setNickname = useAuthStore((s) => s.setNickname);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [nickOpen, setNickOpen] = useState(false);
  const [nickSuccess, setNickSuccess] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // ── 닉네임 변경 ─────────────────────────────────────────────────────────────
  // PATCH /auth/me/nickname 성공 → store.setNickname으로 persist까지 갱신 →
  // 이를 구독하는 메인 "○○님 환영합니다"와 마이페이지가 새로고침 없이 즉시 새 닉네임 표시.
  const nickMutation = useMutation({
    mutationFn: (nickname: string) => authApi.updateNickname(nickname),
    onSuccess: (_, nickname) => {
      setNickname(nickname);
      setNickOpen(false);
      setNickSuccess(true);
    },
  });

  // 중복(DUPLICATE_NICKNAME)은 필드 에러로, 그 외엔 친절 문구로 (회원가입 code 분기 재사용)
  // 객체로 만들어 매 실패마다 참조가 바뀌게 함 → 다이얼로그가 항상 재적용
  const nickErr = nickMutation.error as { code?: string; message?: string } | null;
  const nickFieldError = useMemo(
    () =>
      nickErr?.code === 'DUPLICATE_NICKNAME' ? { message: '이미 사용 중인 닉네임입니다' } : null,
    [nickErr],
  );
  const nickSubmitError =
    nickErr && nickErr.code !== 'DUPLICATE_NICKNAME'
      ? (nickErr.message ?? '오류가 발생했습니다. 다시 시도해주세요')
      : null;

  const openNickDialog = () => {
    nickMutation.reset();
    setNickSuccess(false);
    setNickOpen(true);
  };

  const handleNickOpenChange = (next: boolean) => {
    if (!next) nickMutation.reset();
    setNickOpen(next);
  };

  // ── 비밀번호 변경 ───────────────────────────────────────────────────────────
  // "현재 비밀번호" 확인 엔드포인트가 없어, 비밀번호 찾기와 동일하게 "본인확인 답변(authAnswer)"으로
  // reset 엔드포인트(PATCH password/reset)를 재사용한다. userId는 로그인 유저(store)에서 가져옴.
  // 다이얼로그가 열렸을 때만 질문을 조회 (getPasswordQuestion 재사용).
  const questionQuery = useQuery({
    queryKey: ['passwordQuestion', user?.userId],
    queryFn: () => authApi.getPasswordQuestion(user!.userId),
    enabled: pwOpen && !!user?.userId,
  });

  const changePwMutation = useMutation({
    mutationFn: (vars: { authAnswer: string; newPassword: string }) =>
      authApi.resetPassword(user!.userId, vars.authAnswer, vars.newPassword),
    onSuccess: () => {
      // 세션은 그대로 유지(토큰 변경 없음). 다이얼로그만 닫고 성공 안내 표시.
      setPwOpen(false);
      setPwSuccess(true);
    },
  });

  // reset 400은 우리 맥락에선 답변 불일치 → 그 문구로, 그 외엔 친절 문구로 매핑
  const pwErr = changePwMutation.error as { status?: number; message?: string } | null;
  let pwSubmitError: string | null = null;
  if (pwErr) {
    if (pwErr.status !== undefined && pwErr.status >= 400 && pwErr.status < 500) {
      pwSubmitError = '본인확인 답변이 일치하지 않습니다';
    } else {
      pwSubmitError = pwErr.message ?? '오류가 발생했습니다. 다시 시도해주세요';
    }
  }

  const openPwDialog = () => {
    changePwMutation.reset(); // 이전 에러 초기화
    setPwSuccess(false);
    setPwOpen(true);
  };

  const handlePwOpenChange = (next: boolean) => {
    if (!next) changePwMutation.reset();
    setPwOpen(next);
  };

  // 회원 탈퇴 성공 시 정리해야 하는 클라이언트 상태:
  //   1) 인증 스토어 + persist('bobtong-auth')  → logout()
  //   2) TanStack Query 메모리 캐시            → queryClient.clear()
  //   3) 오프라인 쿼리 캐시('bobtong-query-cache') → localStorage.removeItem
  const deleteMutation = useMutation({
    mutationFn: (password: string) => authApi.deleteUser(password),
    onSuccess: () => {
      logout();
      queryClient.clear();
      localStorage.removeItem('bobtong-query-cache');
      navigate('/login', {
        replace: true,
        state: { message: '회원 탈퇴가 완료되었습니다.' },
      });
    },
  });

  const openDeleteDialog = () => {
    deleteMutation.reset(); // 이전 에러 초기화
    setDeleteOpen(true);
  };

  return (
    <div className="bg-surface flex min-h-screen items-center justify-center px-4 py-8 pb-16">
      <Card className="w-full max-w-80 py-0 sm:max-w-90">
        <CardContent className="flex flex-col gap-6 px-6 py-8 sm:px-9 sm:py-10">
          {/* 로고 + 타이틀 */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl">
              <User className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-foreground text-[20px] leading-snug font-medium">마이페이지</p>
              <p className="text-muted-foreground text-[13px]">내 정보를 관리하세요</p>
            </div>
          </div>

          {/* 내 정보 섹션 */}
          <div className="bg-surface flex flex-col gap-3 rounded-lg p-4">
            {user ? (
              <>
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-foreground text-[13px] font-medium">아이디</span>
                  <span className="text-foreground text-[14px]">{user.userId}</span>
                </div>
                <div className="border-border border-t" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-foreground text-[13px] font-medium">닉네임</span>
                  <span className="text-foreground text-[14px]">{user.nickname}</span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-[13px]">정보를 불러올 수 없습니다</p>
            )}
          </div>

          {/* 닉네임 변경 성공 안내 */}
          {nickSuccess && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>닉네임이 변경되었습니다.</AlertDescription>
            </Alert>
          )}

          {/* 비밀번호 변경 성공 안내 (세션은 유지) */}
          {pwSuccess && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>비밀번호가 변경되었습니다.</AlertDescription>
            </Alert>
          )}

          {/* 계정 관리 */}
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="w-full" onClick={openNickDialog}>
              닉네임 변경
            </Button>
            <Button variant="outline" className="w-full" onClick={openPwDialog}>
              비밀번호 변경
            </Button>
          </div>

          {/* 로그아웃 */}
          <Button className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            로그아웃
          </Button>

          {/* 회원 탈퇴 (위험 영역) */}
          <div className="border-border flex flex-col gap-2 border-t pt-4">
            <p className="text-muted-foreground text-[11px]">위험 구역</p>
            <Button variant="destructive" className="w-full" onClick={openDeleteDialog}>
              회원 탈퇴
            </Button>
          </div>
        </CardContent>
      </Card>

      <ChangeNicknameDialog
        open={nickOpen}
        onOpenChange={handleNickOpenChange}
        currentNickname={user?.nickname ?? ''}
        isSubmitting={nickMutation.isPending}
        fieldError={nickFieldError}
        submitError={nickSubmitError}
        onSubmit={(nickname) => nickMutation.mutate(nickname)}
      />

      <ChangePasswordDialog
        open={pwOpen}
        onOpenChange={handlePwOpenChange}
        authQuestion={questionQuery.data?.authQuestion ?? ''}
        isQuestionLoading={questionQuery.isLoading}
        questionError={
          questionQuery.isError
            ? questionQuery.error instanceof Error
              ? questionQuery.error.message
              : '질문을 불러오지 못했습니다'
            : null
        }
        isSubmitting={changePwMutation.isPending}
        submitError={pwSubmitError}
        onSubmit={(values) => changePwMutation.mutate(values)}
      />

      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={(password) => deleteMutation.mutate(password)}
        isPending={deleteMutation.isPending}
        error={deleteMutation.error instanceof Error ? deleteMutation.error.message : null}
      />
    </div>
  );
}
