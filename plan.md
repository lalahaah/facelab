# plan.md — FaceLab 실행 계획

> Source of Truth. `architecture_research.md` + `wireframe_main.html` 확정 기준.
> 워크플로우: Claude(설계) → Antigravity CLI(실행) → Laha(검증) → git commit/push → 다음 태스크
> **"구현해" 명령 전까지 코드 작성 금지.** 완료된 태스크는 `[x]`로 표시하며 이 문서를 갱신.

## 0. 사전 준비

- [x] Vercel 신규 프로젝트 생성 (`facelab`)
- [x] Firebase 신규 프로젝트 생성 (Firestore 활성화)
- [x] GitHub 신규 레포 생성 (`lalahaah/facelab`)
- [x] `thefacelab.app` 도메인 연결 완료 (2026-12-12, 상세는 7-1절 TASK-A). `facelab.app`은 타인이 이미
      등록해 구매 불가였음. AdSense의 자체 도메인 조건은 충족, 심사 신청 자체는 트래픽 확보 후

## 1. 프로젝트 구조

```
facelab/
├── AGENTS.md
├── app/
│   ├── layout.tsx                  # 메타데이터, GA4, AdSense, 검색엔진 인증 태그
│   ├── page.tsx                    # 홈 (히어로 + 카탈로그 + 프로세스 + 푸터)
│   ├── quiz/[slug]/page.tsx        # 퀴즈 실행 페이지
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   ├── about/page.tsx
│   ├── sitemap.ts
│   ├── favicon.ico                 # 로고 기반 파비콘 (16/32/48)
│   ├── icon.svg                    # 벡터 아이콘 (로고 규격은 7-1절 TASK-012-B)
│   ├── apple-icon.png              # iOS 홈 화면용 180px
│   └── api/
│       └── og/route.tsx            # OG 이미지 (nodejs 런타임, 브랜드 폰트 임베딩)
├── assets/
│   └── fonts/                      # /api/og 전용 서브셋 폰트 (서버 전용, README 참고)
├── components/
│   ├── ViewfinderFrame.tsx         # 브라켓+스캔라인 시그니처 컴포넌트
│   ├── QuizCard.tsx
│   ├── QuizRunner.tsx              # 업로드/촬영→스캔 연출→예측→결과 공통 로직
│   ├── CameraCapture.tsx           # 실시간 카메라 촬영
│   ├── ScanSequence.tsx            # 스캔 연출 (재사용)
│   ├── ResultReveal.tsx            # 결과 리빌 애니메이션 (재사용)
│   ├── SpecimenCard.tsx            # 표본 카드 (stats 모드 / narrative 모드)
│   └── ShareButtons.tsx            # 이미지 저장 / 공유
├── config/
│   ├── quizzes/
│   │   ├── blood-type.ts
│   │   ├── age-estimate.ts
│   │   ├── face-reading.ts
│   │   └── index.ts
│   └── face-reading-phrases.ts     # 관상 문구뱅크 (Claude 작성)
├── lib/
│   ├── firebase.ts
│   └── predictors/
│       ├── hash.ts                 # 공유 해시 유틸 (카드 번호 등)
│       ├── bloodType.ts            # 결정론적 함수
│       ├── ageEstimate.ts          # Teachable Machine 모델 연동
│       └── faceReading.ts          # 랜드마크 추출 + 문구 조합
└── public/
    ├── models/age-estimate/        # Teachable Machine export (model.json 등)
    ├── ads.txt
    └── robots.txt
```

## 2. DB 스키마 (Firebase Firestore)

```
컬렉션: quiz_results
  quizSlug: string
  resultLabel: string
  createdAt: Timestamp (serverTimestamp)
```

이미지/PII 없음. `quizzes` 메타데이터는 DB 대신 `config/quizzes/*.ts` 정적 파일로 관리.
서버 API 라우트 없이 `QuizRunner`에서 Firestore 클라이언트 SDK로 직접 write (보안 규칙: create만 허용).

## 3. API 스펙

| 메서드 | 경로 | 요청 | 응답 |
|---|---|---|---|
| GET | `/api/og` | (없음) / `?quiz=` / `?quiz=&result=` | PNG 1200×630 (OG 이미지, 링크 미리보기용). 없음=브랜드 카드, quiz만=퀴즈 소개 카드, result까지=결과 카드(14자 제한). 잘못된 quiz는 400. 그 외 파라미터는 무시 |

사용자 사진이 들어간 실제 공유 이미지는 서버 API가 아니라 `ShareButtons`가
브라우저에서 `SpecimenCard`를 캡처해서 만든다 (서버로 사진 전송 없음).

## 4. 태스크 목록 — 뼈대/인프라

- [x] **TASK-001** Next.js 14 프로젝트 초기화 + `AGENTS.md` 생성
- [x] **TASK-002** 디자인 토큰 이식 (paper/ink/scan/blood/amber/jade, Sora+IBM Plex Sans KR+Mono)
- [x] **TASK-003** 홈페이지 정적 마크업 (`wireframe_main.html` → JSX)
- [x] **TASK-004** `quizzes` config 구조 + `/quiz/[slug]` 라우팅
- [x] **TASK-006** OG 이미지 공유카드 API
  - ✅ TASK-006B(브랜드 폰트 IBM Plex Sans KR/Sora 임베딩)는 TASK-012에서 해결 (2026-12-12)
- [x] **TASK-007** Firebase Firestore 연결 + write-only 결과 로그
- [x] **TASK-008** 정책 페이지 3종 (개인정보처리방침/이용약관/About)
- [x] **TASK-009** AdSense Auto Ads 스크립트 삽입
  - 📌 심사 신청은 보류 중 — 트래픽 확보 + 도메인 연결 후 진행 예정
- [x] **TASK-010** Vercel 배포 + env 변수 설정
  - 도메인은 `NEXT_PUBLIC_SITE_URL` 환경변수로 관리 (하드코딩 제거 완료)

## 5. 태스크 목록 — 퀴즈별 예측 로직

- [x] **TASK-005-A** 혈액형: 결정론적 함수 (픽셀 해시 → A/B/O/AB 분포 매핑)
- [x] **TASK-005-A2** 스캔 연출 / 사진 활용 / 결과 리빌 애니메이션 / 희귀도 프레이밍
- [x] **TASK-005-A3** 표본 카드(Specimen Card) + 공유 기능
  - ✅ 2026-12-11 재검증 완료: 혈액형/나이 카드 "이미지 저장"·"결과 공유하기" PNG 다운로드 정상.
    카드 액센트 색(테두리/별/태그/스탯 바)이 `@theme inline`로 CSS 변수가 출력되지 않아 투명 처리되던
    버그를 `SpecimenCard.tsx` hex 폴백으로 수정. (관상 서술형 카드·모바일 공유 시트는 실기기 확인)
- [x] **TASK-005-B** 나이 측정: Teachable Machine 모델 연동 (UTKFace 동양인 필터 학습)
  - 정확도는 계속 관찰 중 — 학습 데이터 보강 여지 있음 (추후 필요시 논의)
- [x] **TASK-005-C** 관상: 랜드마크 추출 + 서술형 문구뱅크
  - 2단계 파이프라인(얼굴 탐지 BlazeFace → 크롭 → FaceMesh)으로 상반신/전신 사진도 대응
- [x] **부가 기능** 카메라 실시간 촬영 (업로드와 병행, 3개 퀴즈 공유 지점에 통합)
- [x] **부가 기능** 결과 화면 퀴즈별 "재미로만 봐주세요" 안내 문구

## 6. 태스크 목록 — SEO/트래픽 준비

- [x] 홈페이지 네비게이션 퀴즈 링크 실제 연결
- [x] Google Analytics 4 연동 (측정 ID: G-SP1H48E4HB)
- [x] Google Search Console 등록 (URL 접두어: facelab-eosin.vercel.app, HTML 태그 인증)
- [x] 네이버 서치어드바이저 등록 (HTML 태그 인증)
- [x] `NEXT_PUBLIC_SITE_URL` 환경변수 도입 — 도메인 하드코딩 제거 (metadataBase, sitemap.ts, robots.txt, 카드 워터마크 등)

## 7. 남은 것 / 다음에 결정할 것

- [x] TASK-005-A3 이미지 캡처 정상 동작 재확인
- [x] TASK-006B 공유카드 API 브랜드 폰트 임베딩 — TASK-012에 통합 완료 (2026-12-12)
- [x] 나이 측정 모델 정확도 보강 여부 판단 (2026-12-12) → **재학습은 보류, 전처리 개선(TASK-019)으로 대응**. 상세는 TASK-019 참고.
      재학습 재검토 조건: 검증 기준(4주·방문자 ~1,000명) 충족 후, 실사용에서 어린이/특정 연령대 쏠림이 계속 보고될 때
- [x] 도메인 확정·연결 → `thefacelab.app` (2026-12-12, TASK-A). `NEXT_PUBLIC_SITE_URL` 변경 +
      `public/robots.txt`의 Sitemap 라인 수정 반영 완료 (robots.txt는 정적 파일이라 도메인 변경 시 수동 수정 필요)
- [x] vercel.app 서브도메인 `facelab-eosin` → `thefacelab` 변경 (Vercel 도메인 추가, `NEXT_PUBLIC_SITE_URL`,
      `public/robots.txt` Sitemap 반영 완료)
- [x] 새 도메인 `thefacelab.vercel.app`으로 Google Search Console / 네이버 서치어드바이저 속성 재등록
      (기존 `facelab-eosin` 속성은 삭제하지 않고 유지, 2026-12-11)
  - 네이버: 새 인증 태그를 `layout.tsx`에 병기(기존 토큰 유지) → 소유확인 완료
  - 구글: 기존 태그로 소유권 즉시 확인 완료 (토큰 교체 불필요)
- [x] 새 속성에 `https://thefacelab.vercel.app/sitemap.xml` 제출 완료 (구글 Sitemaps / 네이버 요청 → 사이트맵 제출, 2026-12-11)
- [ ] 트래픽 확보 후 AdSense 심사 신청

## 7-1. 트래픽 확보 태스크 (2026-12-11 E번 논의 결과)

바이럴 루프 = 결과 도달 × 공유율 × (공유물당 클릭) × 클릭 후 스캔 전환. 점검 결과 "공유물 → 클릭" 고리가 끊겨 있었음.
유입 활동(릴스/커뮤니티 시딩)은 011~013 완료 후 시작.

- [x] **TASK-011** 공유 루프 복구 — 카드 푸터에 사이트 주소(`NEXT_PUBLIC_SITE_URL` 자동 추출) + 공유 문구에 퀴즈 링크/UTM
      (`SpecimenCard.tsx`, `ShareButtons.tsx`). 실기기 검증 완료. 카드에 박힌 주소는 도메인 변경 시 갱신 불가 →
      구 주소(`thefacelab.vercel.app`)는 Vercel에서 계속 유지할 것 (현재 `thefacelab.app`으로 308 리다이렉트, TASK-A).
- [x] **TASK-012** 링크 미리보기 — 1200×630 OG 이미지를 홈/퀴즈별로 연결, `/api/og` nodejs 런타임 전환 + 브랜드 폰트 임베딩(006B 통합)
      (`api/og/route.tsx`, `layout.tsx`, `quiz/[slug]/page.tsx`, `assets/fonts/`). 검증 완료 (2026-12-12).
  - 카드 3종: 브랜드(`/api/og`) / 퀴즈 소개(`?quiz=`) / 결과(`?quiz=&result=`, result 14자 제한)
  - 폰트는 서브셋(KS X 1001 + 레포 사용 글자). 문구뱅크에 희귀 글자 추가 시 `assets/fonts/README.md` 참고해 재생성
  - `app/icon.tsx` edge 선언 제거로 빌드의 Edge deprecated 경고 해소 (지정 파일 외 수정, 사용자 승인)
  - 카카오/페이스북/X 디버거에서 링크 캐시 초기화 필요 (배포 후)
- [x] **TASK-012-B** 로고 기반 파비콘 + OG 이미지 정리 — 검증 완료 (2026-12-12)
      (`app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`, `api/og/route.tsx`; `app/icon.tsx` 삭제)
  - 로고 컨셉(링 + scan 블루 점)은 유지. 작은 크기용으로만 광학 보정(링 굵게, ink 타일 위 paper 링).
    `favicon.ico`는 create-next-app 기본 파일이었음 → FaceLab 로고로 교체(16/32/48)
  - **로고 규격**: 64×64 viewBox, ink(`#12141A`) 타일 rx14 / 링 중심 반지름 19·굵기 6 (paper `#F5F6F2`) /
    점 반지름 8 (scan `#2D5BFF`). 링 굵기 ≈ 지름의 14%, 점 ≈ 36% (헤더용 큰 마크는 링 6%). 점은 퀴즈 액센트와 무관하게 항상 scan 블루
  - OG 카드는 텍스트 최소화: 홈=로고+FaceLab+슬로건 / 퀴즈=로고+제목+설명 **첫 문장**(`". "` 기준) / 결과=로고+결과값, 전부 우하단 URL.
    꺽쇠 프레임·스캔 링·스캔라인은 유지. `accuracy` 파라미터는 받아도 무시
  - 사이트 헤더 로고 마크는 `page.tsx`, `quiz/[slug]/page.tsx`에 복사돼 있음 → 추후 `Logo.tsx`로 통합 후보 (이번 범위 밖)
  - 파비콘은 브라우저 캐시가 길어 배포 후 강력 새로고침 필요, 구글 검색 아이콘은 재크롤링에 수일~수주
- [x] **TASK-013** GA4 이벤트 추적 — 검증 완료 (2026-12-12)
      (`lib/analytics.ts` 신규, `components/QuizRunner.tsx`, `components/ShareButtons.tsx`)
  - `trackEvent(name, params)` 래퍼: `window.gtag` 없으면 무시, 개발 모드는 콘솔 로그
  - 이벤트: `scan_start{quiz_slug, source:upload|camera}` / `scan_error{quiz_slug}`(계획 외 추가) /
    `result_view{quiz_slug, result_label, rarity_tier}` / `share_click{quiz_slug}` /
    `share_complete{quiz_slug, method}`(계획 외 추가) / `save_click{quiz_slug}`
  - `method` 값: `native`(기기 공유창), `download`(공유 미지원 폴백), `x`·`facebook`·`threads`·`copy`(PC 메뉴, 메뉴 클릭 = 의도이지 게시 확정 아님)
  - **GA4 관리 화면 설정 필요**: 맞춤 측정기준(범위=이벤트) `quiz_slug`, `result_label`, `rarity_tier`, `source`, `method` 등록(완료),
    `share_complete`·`save_click`은 주요 이벤트로 표시. 맞춤 측정기준은 등록 이후 데이터만 쌓이며 리포트 반영에 24~48시간
  - 2026-12-12 상태: 실시간 보고서에서 이벤트 수신 확인. 관리 > 이벤트 목록에는 아직 기본 4종만 표시(반영 지연 24h).
    주요 이벤트 지정은 선택 사항이며 **소급 적용되지 않음** (목록에 뜨면 별표, 또는 관리 > 주요 이벤트 > 새 주요 이벤트에서 이름 직접 입력)
  - 이벤트 목록(관리 > 이벤트)은 이름만 표시·갱신 지연 24h. 파라미터는 탐색(Explore)에서 확인
- [x] **TASK-016-A** 공유 이미지 한글 baseline 깨짐 수정 — 검증 완료 (2026-12-12)
      (`components/SpecimenCard.tsx`)
  - 원인: `html2canvas-pro`가 letter-spacing ≠ 0 인 텍스트를 글자별로 그리며 한글만 ideographic baseline 적용 →
    크롬 계열(PC/안드로이드)에서 한글이 위로 뜸. Safari(iOS)는 정상
  - 규칙: **카드 안에서 한글이 들어간 요소에는 `tracking-*`(자간)을 쓰지 않는다.** (숫자·영문 span에만 허용)
- [x] **TASK-016-B** PC SNS 공유 메뉴 + 공유 링크 미리보기에 결과 이름 반영 — 검증 완료 (2026-12-12)
      (`components/ShareButtons.tsx`, `components/QuizRunner.tsx`, `app/quiz/[slug]/page.tsx`)
  - PC(`(hover: hover) and (pointer: fine)`): `결과 공유하기` → X / 페이스북 / 스레드 / 링크 복사 메뉴(이미지 생성 없음).
    모바일(터치): 기존 `navigator.share` 이미지 공유 유지. 인스타그램은 웹 공유 URL이 없어 `이미지 저장` 후 직접 업로드
  - 공유 링크: `?utm_*...&result=<결과 이름 14자 이내>` → `generateMetadata`가 `searchParams.result`를 읽어
    제목 `<결과> — FaceLab <퀴즈> 결과` + OG 이미지 `/api/og?quiz=&result=` 적용. canonical은 항상 기본 퀴즈 주소
  - `/quiz/[slug]`는 searchParams 사용으로 정적(SSG) → 동적(ƒ) 렌더로 전환
  - 후속 후보: 카카오톡 공유(카카오 개발자 앱 JS 키 필요), 밴드/라인 추가
- [x] **TASK-014** 결과 화면 "다른 스캔도 해보기" 크로스 링크 — 검증 완료 (2026-12-12)
      (`components/OtherScans.tsx` 신규, `components/QuizRunner.tsx`, `lib/analytics.ts`)
  - 결과 화면 공유/저장 버튼 아래에 `config/quizzes` 목록에서 현재 퀴즈를 뺀 나머지를 카드로 표시(퀴즈 추가 시 수정 불필요).
    카드 = 퀴즈 번호 + 제목 + 설명 첫 문장 + `스캔 시작 →`, 액센트 색은 퀴즈별. 공유 이미지(`cardRef`)에는 포함되지 않음
  - 이벤트 `cross_link_click{quiz_slug: 출발 퀴즈, target_slug: 이동 대상}`. **내부 링크에는 UTM을 붙이지 않는다**(GA4 세션 유입 출처가 덮어써짐)
  - GA4 맞춤 측정기준 `target_slug`(범위=이벤트) 등록 완료 (2026-12-12 사용자 확인)
- [x] **TASK-A** 도메인 `thefacelab.app` 전환 — 검증 완료 (2026-12-12)
      (`app/layout.tsx`, `app/quiz/[slug]/page.tsx`, `app/sitemap.ts`, `app/api/og/route.tsx`, `components/ShareButtons.tsx`,
      `components/SpecimenCard.tsx`, `public/robots.txt`, `app/about/page.tsx`, `app/privacy/page.tsx`)
  - 배경: `facelab.app`은 타인 등록으로 구매 불가 → `thefacelab.app`을 가비아에서 구매. 정식(canonical) 주소 = apex `https://thefacelab.app` (www 없음)
  - DNS(가비아, 네임서버는 가비아 유지): `A @ 216.150.1.1`, `CNAME www 38aaafa5219f00d6.vercel-dns-017.com.` (Vercel 프로젝트별 안내값)
  - Vercel Domains: `thefacelab.app` = Production / `www.thefacelab.app`·`thefacelab.vercel.app`·`facelab-eosin.vercel.app` → 모두 `thefacelab.app`으로
    **308** (경로·`utm_*`·`?result=` 유지 확인). 공유 카드·기존 공유 링크에 구 주소가 박혀 있으므로 vercel.app 도메인은 삭제하지 말 것
  - `NEXT_PUBLIC_SITE_URL` = `https://thefacelab.app` (Production). 코드 기본값(fallback)과 `public/robots.txt` Sitemap도 새 주소로 변경
  - 문의 메일: 개인정보처리방침/About을 `nextidealab.ai@gmail.com`으로 변경 (구 `contact@facelab.app`은 수신 불가 주소였음)
  - 검색엔진: 구글 서치 콘솔(URL 접두어 `https://thefacelab.app`)·네이버 서치어드바이저 신규 속성 등록 + 사이트맵 제출 완료.
    소유권 태그는 `layout.tsx`에 기존 값을 유지한 채 추가(구글 2개/네이버 3개). **구글 HTML 태그 값은 속성마다 다르다**(계정 공통 아님) →
    속성 추가 시 새 값을 `verification.google` 배열에 추가할 것. 구 속성(`facelab-eosin`, `thefacelab.vercel.app`)은 삭제하지 않고 유지
  - 후속 확인: 카카오/페이스북/X 링크 미리보기 캐시 초기화(새 주소). `architecture_research.md`·`wireframe_main.html`에는 구 표기 `facelab.app`이
    남아 있음(과거 문서라 이번 범위에서 수정하지 않음)
- [x] **TASK-015** SEO 콘텐츠 (퀴즈별 설명/FAQ/JSON-LD + 결과 유형별 정적 페이지) — AdSense 승인 요건 겸용 (2026-12-12 완료)
  - 구조: `config/quiz-content/{blood-type,age-estimate,face-reading}.ts` + `index.ts`(레지스트리) — 본문은 **서버 전용 모듈**로 분리
    (`OtherScans` 등 클라이언트 컴포넌트가 `config/quizzes`를 import하므로, 본문을 거기 두면 클라이언트 JS에 실림. 번들 검사로 0건 확인)
  - URL: `/quiz/<slug>` 하단에 소개·작동 방식·결과 타입 목록·FAQ 6개, `/quiz/<slug>/<result>` 결과 해설 정적 페이지 16개
    (혈액형 a/b/o/ab, 나이 teens/twenties/thirties/forties-plus, 관상 8타입) — SSG, `dynamicParams=false`(목록 외 404)
  - SEO: 메타 타이틀/설명, canonical, JSON-LD(WebApplication/FAQPage/BreadcrumbList), sitemap에 결과 16개 추가, 퀴즈 페이지 푸터에 정책 링크
  - 콘텐츠 원칙: 실제 로직에 맞게 정직하게 작성(혈액형=이미지 해시 기반 재미용, 나이=Teachable Machine, 관상=비율 구간 조합). "AI가 얼굴에서 혈액형을 찾는다" 류 주장 금지
  - 새 퀴즈 추가 시: 콘텐츠는 선택 사항 — `config/quiz-content/<slug>.ts` 추가 + `index.ts`에 한 줄 등록(컴포넌트 수정 불필요)
  - 한계/후속: ① FAQPage 리치결과는 구글 제한으로 기대 낮음 ② 결과 페이지 16개는 분량이 짧아 얇은 콘텐츠 리스크 — AdSense는 트래픽·품질 확인 후 신청
    ③ 퀴즈 config·홈의 기존 문구("얼굴 특징에서 혈액형 패턴을 찾아드려요")는 본문과 톤이 어긋남 → 별도 태스크로 정리 ④ 홈에서 결과 페이지로의 내부 링크 미추가
    ⑤ 배포 후 서치 콘솔·네이버 서치어드바이저 sitemap 재제출 + 색인 요청(사용자 작업)
- [x] **TASK-017** 혈액형 퀴즈 소개 문구 정정 (2026-12-12 완료) — 홈 카드(`app/page.tsx`)·`config/quizzes/blood-type.ts`의
  "AI가 얼굴 특징에서 혈액형 패턴을 찾아드려요" → "재미용 혈액형 스캔, 실제 혈액형과는 무관해요". 스캔 중 애니메이션 문구(`QuizRunner.tsx`)는 연출로 유지
- [x] **TASK-018** 카카오톡 공유 (2026-12-12 완료) — `lib/kakao.ts`(SDK 2.8.5 + SRI 지연 로드/초기화/feed 전송) + `ShareButtons.tsx` "카카오톡으로 공유하기" 버튼
  - 메시지: 제목=결과 헤드라인, 이미지=`/api/og?quiz=&result=`, 버튼 "나도 해보기", 링크=기존 공유 URL(UTM 동일). GA4 `share_complete` method `kakao`
  - 설정: 카카오 개발자 콘솔 앱 "FaceLab" JavaScript 키 + JS SDK 도메인 `https://thefacelab.app` 등록, Vercel `NEXT_PUBLIC_KAKAO_JS_KEY`(Config 타입, Production).
    키 미설정 시 버튼·SDK 비활성. 도메인 변경 시 콘솔의 JS SDK 도메인도 함께 변경할 것
  - 이미지: 카카오 피드는 가로형(1200x630) 이미지를 정사각형으로 중앙 크롭하고 `imageWidth/Height`로도 못 막음 → 카카오 공유는 `/api/og?...&shape=square`(800x800, 결과 카드 전용)를 사용.
    카카오 콘솔은 JS SDK 도메인 외에 **앱 > 제품 링크 관리 > 웹 도메인**에도 `https://thefacelab.app` 등록 필요(미등록 시 버튼/링크 동작 안 함)
  - 부수 수정: `ShareButtons.tsx`의 기존 lint 에러(`catch (err: any)`) 제거. 저장소 전체 lint에는 다른 파일의 기존 에러가 남아 있음(별도 정리 후보)
- [x] **TASK-019** 나이 측정 전처리 개선 (2026-12-12 완료) — 얼굴 검출 → 크롭 → 모델 입력 + 오검출 필터 + 사전 로드, "신뢰도"→"확신도"
  - 진단(UTKFace 동양인 320장, 배포 모델 그대로 실행): 얼굴만 자른 사진 정확도 67.8%(±1구간 93.8%, 20대·30대 경계가 약함).
    **사진을 통째로 넣으면** 얼굴이 프레임의 90%만 돼도 54.7%, 70% 이하 약 45%, 20대 적중률 0~12%. 평균 확신도 92% vs 실제 정확도 68%(과신)
    (한계: 테스트 데이터가 학습 데이터와 겹칠 수 있어 상한값, 셀카는 합성 시뮬레이션)
  - 수정: `lib/predictors/faceDetector.ts`(BlazeFace 로더 + 랜드마크 기하 오검출 필터) + `ageEstimate.ts`(검출 박스 폭×0.99 정사각 크롭,
    `FaceNotFoundError`, `preloadAgeModels` 사전 로드/워밍업) + `QuizRunner.tsx`(미검출 안내 화면 연결, 페이지 진입 idle·사진 선택 시 사전 로드).
    시뮬레이션: 크롭 적용 시 얼굴이 작은 사진도 약 65%, 20대 적중률 0%→약 55%
  - 오검출 필터: 사물/풍경 260장 중 약 6%에서 가짜 얼굴 → 기하 검증으로 16건 중 14건 차단, 정렬된 얼굴 293개 중 290개 통과
  - 사용자 검증: 실사용 사진(본인 등)에서 나이대 잘 맞음 확인. 얼굴이 작은 사진(아이 사진)·사무실 사진은 "얼굴을 찾지 못했어요"로 안내됨
  - 후속 후보: ① 결과 카드의 "일치율 NN%"가 "AI 확신도"와 중복·과장 소지(`SpecimenCard`) ② 얼굴이 작아 실패하는 경우 안내 문구에
    "얼굴이 크게 나온 사진" 힌트 추가 ③ `faceReading.ts`의 탐지기와 `faceDetector.ts` 통합 ④ 저장소 전체 lint의 기존 에러(다른 파일) 정리
- [ ] 코드 밖: 릴스/틱톡 데모, 커뮤니티 결과 인증 시딩, 네이버 블로그 키워드 (011~013 이후)

## 8. 사전 커밋 체크 (매 태스크 공통)

```
[ ] .env, .env.local, google-services.json 등 미포함 확인
[ ] 지정된 파일 외 변경 없음 확인 (git diff 확인)
[ ] pnpm build 성공 확인
```
