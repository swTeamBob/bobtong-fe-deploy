// 회원가입 폼 Zod 검증 스키마 — 6개 필드 + 비밀번호 일치 superRefine
import { z } from 'zod';

import { AUTH_QUESTIONS } from '@/features/auth/constants/authQuestions';

// 비밀번호 규칙 — 비밀번호 찾기 등 다른 스키마에서 재사용 (중복 방지)
export const passwordSchema = z
  .string()
  .min(8, '비밀번호는 8자 이상이어야 합니다')
  .max(20, '비밀번호는 20자 이하여야 합니다')
  .regex(/[A-Za-z]/, '영문을 포함해야 합니다')
  .regex(/\d/, '숫자를 포함해야 합니다')
  .regex(/[!@#$%^&*()_+\-=[\]{};:'",./<>?]/, '특수문자를 포함해야 합니다');

// 닉네임 규칙 — 마이페이지 닉네임 변경 등 다른 스키마에서 재사용 (중복 방지)
export const nicknameSchema = z
  .string()
  .min(2, '닉네임은 2자 이상이어야 합니다')
  .max(20, '닉네임은 20자 이하여야 합니다');

export const signupSchema = z
  .object({
    userId: z
      .string()
      .min(4, '아이디는 4자 이상이어야 합니다')
      .max(20, '아이디는 20자 이하여야 합니다')
      .regex(/^[a-zA-Z]/, '아이디는 영문으로 시작해야 합니다')
      .regex(/^[a-zA-Z0-9_]+$/, '영문, 숫자, 언더바(_)만 사용 가능합니다'),

    password: passwordSchema,

    passwordConfirm: z.string().min(1, '비밀번호 확인을 입력해주세요'),

    nickname: nicknameSchema,

    authQuestion: z.enum(AUTH_QUESTIONS, {
      message: '본인확인 질문을 선택해주세요',
    }),

    authAnswer: z.string().min(1, '답변을 입력해주세요').max(255, '답변은 255자 이하여야 합니다'),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.passwordConfirm) {
      ctx.addIssue({
        code: 'custom',
        message: '비밀번호가 일치하지 않습니다',
        path: ['passwordConfirm'],
      });
    }
  });

export type SignupFormValues = z.infer<typeof signupSchema>;
