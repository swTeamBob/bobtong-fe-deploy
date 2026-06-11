// shadcn/ui 컴포넌트에서 사용하는 클래스 병합 유틸리티
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
