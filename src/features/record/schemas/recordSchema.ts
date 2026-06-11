// 기록 작성 폼의 Zod 검증 스키마 — 규칙별 메시지 분리
import { z } from 'zod';

// 로컬 시간대 기준 오늘 yyyy-mm-dd (방문일 기본값/미래 검증에 공용)
export function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const recordSchema = z.object({
  restaurantId: z.string().min(1, '식당을 선택해주세요'),

  restaurantName: z.string().min(1, '식당 이름이 필요합니다'),

  rating: z
    .number()
    .min(0.5, '별점을 선택해주세요')
    .max(5, '별점은 5점을 초과할 수 없습니다')
    .refine((v) => Math.round(v * 2) === v * 2, '별점은 0.5 단위여야 합니다'),

  visitDate: z
    .string()
    .min(1, '방문일을 입력해주세요')
    .refine((v) => v <= todayStr(), '미래 날짜는 선택할 수 없습니다'),

  photoUrls: z.array(z.string()).max(3, '사진은 최대 3장까지 첨부할 수 있습니다'),

  personalReview: z.string().max(1000, '한줄평은 1000자 이하여야 합니다').optional(),

  tags: z.array(z.string()).max(10, '태그는 최대 10개까지 입력할 수 있습니다'),
});

export type RecordFormValues = z.infer<typeof recordSchema>;
