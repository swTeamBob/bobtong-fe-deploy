// 회원가입 본인확인 질문 고정 목록 — BE에 한글 문자열 그대로 전송
export const AUTH_QUESTIONS = [
  '가장 좋아하는 음식은?',
  '어머니의 성함은?',
  '출신 초등학교 이름은?',
  '어렸을 때 키운 반려동물 이름은?',
  '가장 친한 친구의 이름은?',
  '인생 첫 여행지는?',
] as const;

export type AuthQuestion = (typeof AUTH_QUESTIONS)[number];
