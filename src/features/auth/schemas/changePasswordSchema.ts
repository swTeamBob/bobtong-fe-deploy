// 마이페이지 비밀번호 변경 폼 Zod 스키마 — 본인확인 답변 + 새 비밀번호(+확인)
// 새 비밀번호 규칙은 signupSchema.passwordSchema 재사용 (중복 방지)
import { z } from 'zod';

import { passwordSchema } from './signupSchema';

export const changePasswordSchema = z
  .object({
    authAnswer: z.string().min(1, '답변을 입력해주세요').max(255, '답변은 255자 이하여야 합니다'),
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

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
