// 마이페이지 닉네임 변경 폼 Zod 스키마 — 회원가입 닉네임 규칙(2~20자) 재사용
import { z } from 'zod';

import { nicknameSchema } from './signupSchema';

export const changeNicknameSchema = z.object({
  nickname: nicknameSchema,
});

export type ChangeNicknameValues = z.infer<typeof changeNicknameSchema>;
