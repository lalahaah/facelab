import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CSSProperties, ReactNode } from 'react';
import { getQuizBySlug, quizzes } from '@/config/quizzes';
import type { AccentColor } from '@/types/quiz';

// 링크 미리보기(카톡/X/디스코드 등) 표준 규격
const SIZE = { width: 1200, height: 630 };

// 서버 전용 폰트 (public이 아닌 assets/fonts — 브라우저로 배포되지 않음). 요청과 무관하므로 모듈 스코프에서 1회 로드.
// 서브셋 범위/라이선스: assets/fonts/README.md
const FONT_DIR = join(process.cwd(), 'assets/fonts');
const [plexMedium, plexBold, soraExtraBold] = await Promise.all([
  readFile(join(FONT_DIR, 'IBMPlexSansKR-Medium.subset.ttf')),
  readFile(join(FONT_DIR, 'IBMPlexSansKR-Bold.subset.ttf')),
  readFile(join(FONT_DIR, 'Sora-ExtraBold.subset.ttf')),
]);

// 디자인 토큰 (AGENTS.md 기준, 변경 금지)
const PAPER = '#F5F6F2';
const INK = '#12141A';
const COLORS: Record<AccentColor, string> = {
  scan: '#2D5BFF',
  blood: '#E63950',
  amber: '#F2A93C',
  jade: '#1FA37D',
};

// 반드시 process.env.NEXT_PUBLIC_SITE_URL 직접 참조 (카드/공유 링크와 동일한 방식)
const SITE_HOST = (process.env.NEXT_PUBLIC_SITE_URL || 'https://facelab.app')
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

const PRIVACY_LINE = '사진은 서버로 전송되지 않아요 · 무료';

function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// 로고 마크 (링 + 스캔 포인트). app/icon.svg 와 같은 비율 — 링 굵기 14%, 점 36% (큰 사이즈는 링을 얇게 보정)
// 점은 퀴즈 액센트와 무관하게 항상 브랜드 scan 블루로 고정
function Mark({ size }: { size: number }) {
  const ring = size >= 80 ? Math.round(size * 0.09) : Math.max(3, Math.round(size * 0.14));
  const dot = Math.round(size * 0.36);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: 999,
        border: `${ring}px solid ${PAPER}`,
      }}
    >
      <div style={{ display: 'flex', width: dot, height: dot, borderRadius: 999, backgroundColor: COLORS.scan }} />
    </div>
  );
}

// 뷰파인더 브라켓 + 스캔라인 (사이트 시그니처를 이미지 규격에 맞춰 인라인 스타일로 표현)
function Frame({ accent, children }: { accent: string; children: ReactNode }) {
  const bracket = (pos: CSSProperties, borders: CSSProperties) => (
    <div style={{ display: 'flex', position: 'absolute', width: 56, height: 56, ...pos, ...borders }} />
  );
  const edge = `4px solid ${accent}`;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '64px 92px',
        backgroundColor: INK,
        color: PAPER,
        fontFamily: 'Plex, Sora',
      }}
    >
      {bracket({ top: 36, left: 36 }, { borderTop: edge, borderLeft: edge })}
      {bracket({ top: 36, right: 36 }, { borderTop: edge, borderRight: edge })}
      {bracket({ bottom: 36, left: 36 }, { borderBottom: edge, borderLeft: edge })}
      {bracket({ bottom: 36, right: 36 }, { borderBottom: edge, borderRight: edge })}
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          left: 36,
          right: 36,
          top: 116,
          height: 2,
          backgroundImage: `linear-gradient(90deg, ${rgba(accent, 0)}, ${rgba(accent, 0.55)}, ${rgba(accent, 0)})`,
        }}
      />
      {children}
    </div>
  );
}

function Header({ left, right, accent, showMark = true }: { left: string; right?: string; accent: string; showMark?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {showMark && <Mark size={40} />}
        <div style={{ display: 'flex', fontFamily: 'Sora', fontWeight: 800, fontSize: 28, letterSpacing: '0.18em', color: accent }}>
          {left}
        </div>
      </div>
      {right && (
        <div style={{ display: 'flex', fontFamily: 'Sora', fontWeight: 800, fontSize: 20, letterSpacing: '0.18em', color: rgba(PAPER, 0.4) }}>
          {right}
        </div>
      )}
    </div>
  );
}

function Footer() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: 'auto' }}>
      <div style={{ display: 'flex', fontWeight: 500, fontSize: 24, color: rgba(PAPER, 0.55) }}>{PRIVACY_LINE}</div>
      <div style={{ display: 'flex', fontFamily: 'Sora', fontWeight: 800, fontSize: 26, color: PAPER }}>{SITE_HOST}</div>
    </div>
  );
}

function CtaPill({ accent, label }: { accent: string; label: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignSelf: 'flex-start',
        padding: '14px 40px',
        borderRadius: 999,
        backgroundColor: accent,
        color: accent === COLORS.amber ? INK : '#FFFFFF',
        fontWeight: 700,
        fontSize: 32,
      }}
    >
      {label}
    </div>
  );
}

// 홈/기본: 브랜드 카드
function BrandCard() {
  return (
    <Frame accent={COLORS.scan}>
      <Header left="FACE ANALYSIS LAB" accent={COLORS.scan} showMark={false} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 30 }}>
        <Mark size={112} />
        <div style={{ display: 'flex', fontFamily: 'Sora', fontWeight: 800, fontSize: 132, lineHeight: 1 }}>FaceLab</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', fontWeight: 700, fontSize: 46, lineHeight: 1.3, marginTop: 22 }}>
        <div style={{ display: 'flex' }}>사진 한 장으로 알아보는</div>
        <div style={{ display: 'flex' }}>혈액형 · 나이 · 관상</div>
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 28 }}>
        {quizzes.map((q) => (
          <div
            key={q.slug}
            style={{
              display: 'flex',
              padding: '6px 24px',
              borderRadius: 999,
              border: `2px solid ${COLORS[q.accentColor]}`,
              color: COLORS[q.accentColor],
              fontWeight: 700,
              fontSize: 24,
            }}
          >
            {q.title}
          </div>
        ))}
      </div>
      <Footer />
    </Frame>
  );
}

// 퀴즈 페이지: 퀴즈 소개 카드
function QuizCard({ slug }: { slug: string }) {
  const quiz = getQuizBySlug(slug)!;
  const accent = COLORS[quiz.accentColor];
  return (
    <Frame accent={accent}>
      {/* 우측 장식: 스캔 링 */}
      <div style={{ display: 'flex', position: 'absolute', right: 120, top: 150, width: 330, height: 330, borderRadius: 999, border: `3px solid ${rgba(accent, 0.28)}` }} />
      <div style={{ display: 'flex', position: 'absolute', right: 175, top: 205, width: 220, height: 220, borderRadius: 999, border: `3px solid ${rgba(accent, 0.45)}` }} />
      <div style={{ display: 'flex', position: 'absolute', right: 275, top: 305, width: 20, height: 20, borderRadius: 999, backgroundColor: accent }} />
      <Header left={`FACELAB · ${quiz.labNumber}`} accent={accent} />
      <div style={{ display: 'flex', fontWeight: 700, fontSize: 112, lineHeight: 1.1, marginTop: 34 }}>{quiz.title}</div>
      <div style={{ display: 'flex', fontWeight: 500, fontSize: 34, lineHeight: 1.5, color: rgba(PAPER, 0.72), maxWidth: 780, marginTop: 14, wordBreak: 'keep-all' }}>
        {quiz.description}
      </div>
      <div style={{ display: 'flex', marginTop: 28 }}>
        <CtaPill accent={accent} label="지금 무료로 스캔하기" />
      </div>
      <Footer />
    </Frame>
  );
}

// 결과 카드 (?quiz=&result=&accuracy=)
function ResultCard({ slug, result, accuracy }: { slug: string; result: string; accuracy: number | null }) {
  const quiz = getQuizBySlug(slug)!;
  const accent = COLORS[quiz.accentColor];
  const len = Array.from(result).length;
  const resultSize = len <= 4 ? 148 : len <= 7 ? 108 : 78;
  return (
    <Frame accent={accent}>
      <Header left={`FACELAB · ${quiz.labNumber}`} accent={accent} />
      <div style={{ display: 'flex', fontWeight: 500, fontSize: 34, color: rgba(PAPER, 0.62), marginTop: 38 }}>
        당신의 {quiz.title} 결과는
      </div>
      <div style={{ display: 'flex', fontFamily: 'Sora, Plex', fontWeight: 800, fontSize: resultSize, lineHeight: 1.1, marginTop: 8 }}>
        {result}
      </div>
      {accuracy !== null && (
        <div style={{ display: 'flex', fontWeight: 500, fontSize: 36, color: rgba(PAPER, 0.62), marginTop: 8 }}>
          일치율 {accuracy}%
        </div>
      )}
      <div style={{ display: 'flex', marginTop: 28 }}>
        <CtaPill accent={accent} label="나도 해보기" />
      </div>
      <Footer />
    </Frame>
  );
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const quizSlug = searchParams.get('quiz');
    const rawResult = searchParams.get('result');
    const rawAccuracy = searchParams.get('accuracy');

    // quiz가 없으면 브랜드 카드. 있는데 모르는 slug면 400
    if (quizSlug && !getQuizBySlug(quizSlug)) {
      return new Response('Invalid quiz slug', { status: 400 });
    }

    // 임의 문구가 우리 도메인 이미지로 찍히지 않도록 길이 제한
    const result = rawResult ? Array.from(rawResult.trim()).slice(0, 14).join('') : '';
    const parsedAccuracy = rawAccuracy ? Number.parseInt(rawAccuracy, 10) : NaN;
    const accuracy = Number.isFinite(parsedAccuracy) ? Math.min(100, Math.max(0, parsedAccuracy)) : null;

    let card: ReactNode;
    if (quizSlug && result) {
      card = <ResultCard slug={quizSlug} result={result} accuracy={accuracy} />;
    } else if (quizSlug) {
      card = <QuizCard slug={quizSlug} />;
    } else {
      card = <BrandCard />;
    }

    return new ImageResponse(card, {
      ...SIZE,
      // 같은 URL을 크롤러가 반복 요청하므로 CDN에서 1시간 캐시 (디자인 수정 시 반영 지연 최소화)
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
      fonts: [
        { name: 'Plex', data: plexMedium, weight: 500, style: 'normal' },
        { name: 'Plex', data: plexBold, weight: 700, style: 'normal' },
        { name: 'Sora', data: soraExtraBold, weight: 800, style: 'normal' },
      ],
    });
  } catch (e) {
    console.error('Failed to generate OG image', e);
    return new Response('Failed to generate image', { status: 500 });
  }
}
