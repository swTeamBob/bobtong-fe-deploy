// 비밀번호 찾기 3단계 스텝 Zod 스키마
// 새 비밀번호 규칙은 signupSchema.passwordSchema 재사용 (중복 방지)
import { z } from 'zod';

import { passwordSchema } from './signupSchema';

export const step1Schema = z.object({
  userId: z.string().min(1, '아이디를 입력해주세요'),
});

export const step2Schema = z.object({
  authAnswer: z.string().min(1, '답변을 입력해주세요').max(255, '답변은 255자 이하여야 합니다'),
});

export const step3Schema = z
  .object({
    newPassword: passwordSchema,
    newPasswordConfirm: z.string().min(1, '비밀번호 확인을 입력해주세요'),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.newPasswordConfirm) {
      ctx.addIssue({
        code: 'custom',
        message: '비밀번호가 일치하지 않습니다',
        path: ['newPasswordConfirm'],
      });
    }
  });

export type Step1Values = z.infer<typeof step1Schema>;
export type Step2Values = z.infer<typeof step2Schema>;
export type Step3Values = z.infer<typeof step3Schema>;
