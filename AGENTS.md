# AGENTS.md — FaceLab

> 모든 AI 세션(Antigravity CLI 등)은 작업 시작 전 이 파일 전체를 읽는다.
> 이 파일과 `architecture_research.md`, `plan.md`가 충돌하면 `plan.md`의 현재 태스크가 우선한다.

## 프로젝트 개요

- **이름**: FaceLab (페이스랩)
- **도메인**: thefacelab.app (apex가 정식 주소, www·구 vercel.app 주소는 308 리다이렉트)
- **한 줄 설명**: 사진 한 장으로 혈액형/나이/관상을 분석하는 AI 얼굴 분석 퀴즈 플랫폼
- **수익 모델**: Google AdSense
- **트래픽 전략**: 결과 공유 카드(인스타 스토리) 바이럴 + SEO
- **참고 문서**: `architecture_research.md`(아키텍처), `plan.md`(태스크 계획, 현재 진행 상태)

## 기술 스택

| 영역 | 선택 |
|---|---|
| Framework | Next.js 16.3.0 (Turbopack), React 19, App Router, TypeScript |
| Styling | Tailwind CSS |
| UI | shadcn/ui |
| AI 추론 | TensorFlow.js — **클라이언트(브라우저)에서만 실행, 서버 전송 없음** |
| DB | Firebase Firestore (클라이언트 SDK, write-only 결과 로그) |
| 배포 | Vercel |
| 패키지 매니저 | pnpm |

## 디자인 토큰 (변경 금지, `wireframe_main.html` 기준 확정)

```
paper:  #F5F6F2   (배경)
ink:    #12141A   (텍스트)
inkfade:#5B5F6B   (보조 텍스트)
scan:   #2D5BFF   (공용 액센트 / CTA)
blood:  #E63950   (혈액형 퀴즈 전용)
amber:  #F2A93C   (나이 측정 퀴즈 전용)
jade:   #1FA37D   (관상 퀴즈 전용)
line:   #DEDFD8   (보더)

font-display: Sora
font-body:    IBM Plex Sans KR
font-mono:    IBM Plex Mono  (카탈로그 태그, 데이터 라벨 전용)
```

시그니처 요소(뷰파인더 브라켓 + 스캔라인)는 `components/ViewfinderFrame.tsx` 하나로 관리하고 재사용한다. 임의로 새 버전 만들지 말 것.

## 코딩 컨벤션

- **지정된 파일 외 절대 건드리지 않는다.** 태스크 프롬프트에 명시된 파일만 수정.
- 파일 변경은 diff가 아니라 **완전한 파일 교체** 방식으로 작성한다.
- 새 퀴즈 추가 시 `config/quizzes/*.ts`에 config 파일 + 언어별 사전(`messages/*.ts`) 항목을 추가 — 컴포넌트 코드 수정 금지 (플러그인 구조 유지).
- 화면 문구는 코드에 직접 쓰지 않고 `messages/*.ts`에 넣는다. 약관류는 `content/legal/`(한국어가 원문).
- 커밋 메시지는 태스크 번호 포함: `TASK-003: 홈페이지 정적 마크업`

## 민감 파일 — 절대 커밋 금지

```
.env
.env.local
google-services.json
```

매 태스크 완료 후 커밋 전 `git status`로 위 파일이 스테이징되지 않았는지 확인한다.

## 워크플로우

1. 세션 시작 시 이 파일 + `plan.md`의 미완료 태스크 확인
2. 프롬프트에 명시된 **딱 하나의 태스크만** 수행
3. 완료 후 사용자 검증 대기 — **다음 태스크로 자동 진행하지 않는다**
4. 사용자 확인 후: `plan.md`의 해당 태스크를 `[x]`로 표시, 이 파일 하단 진행 로그 갱신
5. git commit & push

## 진행 로그

| 날짜 | 태스크 | 비고 |
|---|---|---|
| 2026-08-09 | TASK-005-A | 혈액형 결정론적 예측 로직 |
| 2026-08-09 | TASK-005-A2 | 혈액형 스캔 및 리빌 애니메이션 |
| 2026-08-09 | TASK-005-A3 | 표본 카드 스타일 및 공유/저장 기능 |
| 2026-09-19 | TASK-005-B | 나이 측정 Teachable Machine 모델 연동 |
| 2026-09-19 | TASK-005-C | 관상 랜드마크 분석 및 서술형 리포트 연동 |
| 2026-12-11 | TASK-005-A3 | 이미지 캡처 재검증 + 표본 카드 액센트 색 폴백 수정 |
| 2026-12-11 | TASK-011 | 공유 카드에 사이트 주소 + 공유 링크(UTM) 추가 |
| 2026-12-12 | TASK-012 | 링크 미리보기 OG 이미지 연결 + /api/og 개편(폰트 임베딩, nodejs 런타임, TASK-006B 통합) + icon.tsx edge 제거 |
| 2026-12-12 | TASK-012-B | 로고 기반 파비콘(favicon.ico/icon.svg/apple-icon) + OG 이미지 로고 적용 및 텍스트 정리 |
| 2026-12-12 | TASK-013 | GA4 이벤트 추적(scan_start/scan_error/result_view/share_click/share_complete/save_click) |
| 2026-12-12 | TASK-016-A | 크롬 계열 공유 이미지 한글 baseline 깨짐 수정(카드 한글 요소 letter-spacing 제거) |
| 2026-12-12 | TASK-016-B | PC SNS 공유 메뉴(X/페이스북/스레드/링크 복사) + 공유 링크 미리보기에 결과 이름 반영 |
| 2026-12-12 | TASK-014 | 결과 화면 "다른 스캔도 해보기" 크로스 링크 + cross_link_click 이벤트 |
| 2026-12-12 | TASK-A | 도메인 thefacelab.app 전환(가비아 DNS, apex 정식 주소, www·구 vercel.app 308) + 코드 기본값/robots.txt/문의 메일 변경 + 구글·네이버 소유권 태그 및 서치 콘솔·서치어드바이저 재등록 |
| 2026-12-12 | TASK-015 | 퀴즈별 SEO 본문/FAQ/JSON-LD + 결과 타입 정적 페이지 16개(`/quiz/[slug]/[result]`) + sitemap 반영. 본문은 `config/quiz-content/`(서버 전용)에 분리 |
| 2026-12-12 | TASK-017 | 혈액형 퀴즈 소개 문구를 재미용 표기로 정정(홈 카드 + config) |
| 2026-12-12 | TASK-018 | 카카오톡 공유(Kakao JS SDK feed 메시지, `lib/kakao.ts`) + ShareButtons lint 에러(any) 정리 |
| 2026-12-26 | TASK-026 | Vercel에서 한국어(`/`)로 전환 시 404 수정(`/` rewrite를 beforeFiles로). 로컬 next start에서는 재현되지 않으므로 라우팅 변경은 미리보기에서 `tests/language-switch.check.mjs`로 확인 |

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
