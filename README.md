# 밥통 (RestaurantList-fe2)

소프트웨어 공학 4인팀 프로젝트의 프론트엔드 저장소.
사용자가 방문한 맛집을 기록하고, 폴더로 정리하며, 친구들과 공유할 수 있는 웹 서비스.

## 기술 스택
- React 19 + Vite 8
- TypeScript 6
- Tailwind CSS v4 (CSS-first 설정)
- React Router v7 (createBrowserRouter)
- Zustand (상태관리, Phase 1.2에서 도입 예정)
- Axios + TanStack Query (HTTP, Phase 1.2에서 도입 예정)
- React Hook Form + Zod (폼 검증, Phase 1.3에서 도입 예정)

## 환경 요구사항
- Node.js >= 24 (LTS)
- pnpm >= 9 (다른 패키지 매니저 사용 금지)

## 시작하기

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 개발 서버 실행
```bash
pnpm dev
```
브라우저에서 http://localhost:5173 으로 접속.

### 3. 기타 명령
```bash
pnpm typecheck      # 타입 체크
pnpm lint           # ESLint 실행
pnpm format         # Prettier 자동 정렬
pnpm format:check   # 포맷 검증만
pnpm build          # 프로덕션 빌드
```

## 배포 (Vercel)

Vercel 정적 호스팅으로 배포한다. FE는 `VITE_API_BASE_URL`(절대경로)로 BE를 직접 호출하며, Vercel은 정적 자산 서빙과 SPA 라우팅 폴백만 담당한다(BE 프록시 rewrite 없음).

### 1. 프로젝트 연결
1. [Vercel 대시보드](https://vercel.com)에서 **Add New → Project**로 GitHub 저장소(`RestaurantList-fe2`)를 import 한다.
2. Framework Preset은 **Vite**로 자동 감지되어 별도 설정이 필요 없다.
   - Build Command: `pnpm build`
   - Output Directory: `dist`

### 2. 환경변수 등록
Vercel 대시보드 **Settings → Environment Variables**에 아래를 등록한다. (`.env.local`은 로컬 전용이며 배포에는 사용되지 않는다.)

| 변수 | 설명 |
| --- | --- |
| `VITE_API_BASE_URL` | BE REST API base URL (trailing `/api` 포함) |
| `VITE_KAKAO_REST_API_KEY` | 카카오 길찾기 REST API 키 |
| `VITE_KAKAO_JS_KEY` | 카카오 지도 SDK JavaScript 키 (배포 도메인을 카카오 앱 화이트리스트에 등록해야 지도가 로드됨) |

### 3. SPA 라우팅
[vercel.json](vercel.json)의 폴백 rewrite가 모든 경로를 `/index.html`로 보내, `/records/123` 같은 deep-link 직접 접속·새로고침에도 404 없이 동작한다. 실제 정적 파일은 파일시스템이 우선 서빙되므로 영향받지 않는다.

### BE HTTPS 전환 메모
baseURL이 코드에 하드코딩돼 있지 않으므로, BE가 HTTPS로 전환되면 **Vercel의 `VITE_API_BASE_URL` 값만 `https://...`로 바꿔 재배포**하면 된다(코드 변경 불필요). 단, Vercel은 HTTPS로 서빙되기 때문에 BE가 HTTP인 동안에는 브라우저가 **mixed-content(HTTPS 페이지 → HTTP API 호출)**를 차단할 수 있다. 정상 통신을 위해 BE의 HTTPS 전환이 필요하다.

## 폴더 구조
```
src/
├── app/                  # 앱 진입점 (App.tsx, main.tsx, router.tsx, pages/)
├── features/             # 도메인별 기능
│   ├── auth/             # 회원가입, 로그인 (FR-01, FR-02)
│   ├── record/           # 기록 CRUD (FR-12, 13, 14)
│   ├── folder/           # 폴더 관리, 공유 (FR-15, 18, 19)
│   ├── search/           # 검색, 필터, 정렬 (FR-04, 05, 06)
│   └── profile/          # 프로필 수정 (FR-20)
├── shared/               # 공통 (components, hooks, lib, types, styles)
└── assets/               # 이미지, 아이콘
```

## 브랜치 전략
- `main` — 항상 배포 가능한 상태 유지, PR 머지로만 업데이트
- `feature/{본인이름}` — 개인 작업 브랜치
- main에 직접 push 금지

## VSCode 설정
프로젝트 처음 열면 권장 확장 알림이 뜹니다. 모두 설치.
- Prettier - Code formatter
- ESLint
- Tailwind CSS IntelliSense
- Pretty TypeScript Errors
- Error Lens

설치 후 VSCode 재시작하면 저장 시 자동 포맷이 동작합니다.

## 라이선스
학생 프로젝트 (비공개)
