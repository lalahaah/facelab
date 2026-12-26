import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CSSProperties, ReactNode } from 'react';
import { getQuizBySlug } from '@/config/quizzes';
import { getMessages } from '@/messages';
import { ACTIVE_LOCALES, isLocale, type Locale } from '@/lib/i18n';
import { resultDisplayLabel } from '@/lib/results/keys';
import type { AccentColor } from '@/types/quiz';

// 링크 미리보기(카톡/X/디스코드 등) 표준 규격
const SIZE = { width: 1200, height: 630 };

// 서버 전용 폰트 (public이 아닌 assets/fonts — 브라우저로 배포되지 않음). 요청과 무관하므로 모듈 스코프에서 1회 로드.
// 서브셋 범위/라이선스: assets/fonts/README.md
const FONT_DIR = join(process.cwd(), 'assets/fonts');
const [plexMedium, plexBold, soraExtraBold, plexJpMedium, plexJpBold] = await Promise.all([
  readFile(join(FONT_DIR, 'IBMPlexSansKR-Medium.subset.ttf')),
  readFile(join(FONT_DIR, 'IBMPlexSansKR-Bold.subset.ttf')),
  readFile(join(FONT_DIR, 'Sora-ExtraBold.subset.ttf')),
  readFile(join(FONT_DIR, 'IBMPlexSansJP-Medium.subset.ttf')),
  readFile(join(FONT_DIR, 'IBMPlexSansJP-Bold.subset.ttf')),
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
const SITE_HOST = (process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app')
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// 설명은 첫 문장만 노출 (". " 또는 "。" 기준). 마침표가 끝에만 있는 한 문장짜리 설명은 그대로 사용
function firstSentence(text: string): string {
  const end = text.search(/\. |。/);
  return end === -1 ? text : text.slice(0, end + 1);
}

// 본문 글꼴 이름. 일본어만 가나·한자가 있는 Plex JP를 쓴다
const textFont = (locale: Locale) => (locale === 'ja' ? 'PlexJP' : 'Plex');

// 결과 이름 글자 크기 [4자 이하, 7자 이하, 그 이상]. 일본어(전각)는 한 단계 작게
function resultFontSize(result: string, locale: Locale, [short, medium, long]: [number, number, number]): number {
  const len = Array.from(result).length;
  if (locale === 'ja') return len <= 4 ? Math.min(short, 120) : len <= 7 ? long : 60;
  return len <= 4 ? short : len <= 7 ? medium : long;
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

// 로고 마크 + 제목 락업 — 마크 크기는 글자 크기에 비례
function Lockup({ text, fontSize, fontFamily, fontWeight }: { text: string; fontSize: number; fontFamily: string; fontWeight: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(fontSize * 0.26) }}>
      <Mark size={Math.round(fontSize * 0.85)} />
      <div style={{ display: 'flex', fontFamily, fontWeight, fontSize, lineHeight: 1.1 }}>{text}</div>
    </div>
  );
}

// 우측 장식: 스캔 링 (퀴즈 소개/결과 카드 공통). 중심 (960, 279) = 프레임 본문 영역의 세로 중앙.
// absolute 좌표는 프레임 패딩(좌우 92 / 상하 64) 안쪽 기준이라 그만큼 빼서 지정
function Rings({ accent }: { accent: string }) {
  return (
    <>
      <div style={{ display: 'flex', position: 'absolute', left: 703, top: 50, width: 330, height: 330, borderRadius: 999, border: `3px solid ${rgba(accent, 0.28)}` }} />
      <div style={{ display: 'flex', position: 'absolute', left: 758, top: 105, width: 220, height: 220, borderRadius: 999, border: `3px solid ${rgba(accent, 0.45)}` }} />
      <div style={{ display: 'flex', position: 'absolute', left: 858, top: 205, width: 20, height: 20, borderRadius: 999, backgroundColor: accent }} />
    </>
  );
}

// 뷰파인더 브라켓 + 스캔라인 (사이트 시그니처를 이미지 규격에 맞춰 인라인 스타일로 표현)
// 본문은 프레임 안에서 세로 중앙 정렬, 하단 우측에 URL
// decor는 본문 컨테이너 밖(프레임 최상위)에 둬야 함 — 안에 두면 justify-content: center 때문에 본문 높이에 따라 위치가 밀림
function Frame({ accent, locale, decor, children }: { accent: string; locale: Locale; decor?: ReactNode; children: ReactNode }) {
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
        fontFamily: `${textFont(locale)}, Sora`,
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
          top: 512,
          height: 2,
          backgroundImage: `linear-gradient(90deg, ${rgba(accent, 0)}, ${rgba(accent, 0.55)}, ${rgba(accent, 0)})`,
        }}
      />
      {decor}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center', marginBottom: 36 }}>{children}</div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
        <div style={{ display: 'flex', fontFamily: 'Sora', fontWeight: 800, fontSize: 30, color: PAPER }}>{SITE_HOST}</div>
      </div>
    </div>
  );
}

// 홈/기본: 로고 + FaceLab / 슬로건
function BrandCard({ locale }: { locale: Locale }) {
  const [first, second] = getMessages(locale).og.brandLines;
  return (
    <Frame accent={COLORS.scan} locale={locale}>
      <Lockup text="FaceLab" fontSize={132} fontFamily="Sora" fontWeight={800} />
      <div style={{ display: 'flex', flexDirection: 'column', fontWeight: 700, fontSize: 48, lineHeight: 1.35, marginTop: 30 }}>
        <div style={{ display: 'flex' }}>{first}</div>
        <div style={{ display: 'flex' }}>{second}</div>
      </div>
    </Frame>
  );
}

// 퀴즈 페이지: 로고 + 퀴즈 제목 / 설명 첫 문장
function QuizCard({ slug, locale }: { slug: string; locale: Locale }) {
  const quiz = getQuizBySlug(slug)!;
  const text = getMessages(locale).quizzes[slug];
  // 긴 제목(영어)은 우측 장식 링과 겹치지 않게 줄인다
  // 일본어는 전각이라 더 적은 글자에서 넘친다
  const titleSize = Array.from(text.title).length > (locale === 'ja' ? 5 : 8) ? 72 : 104;
  const accent = COLORS[quiz.accentColor];
  return (
    <Frame accent={accent} locale={locale} decor={<Rings accent={accent} />}>
      <Lockup text={text.title} fontSize={titleSize} fontFamily={textFont(locale)} fontWeight={700} />
      <div style={{ display: 'flex', fontWeight: 500, fontSize: 36, lineHeight: 1.5, color: rgba(PAPER, 0.72), maxWidth: 700, marginTop: 28, wordBreak: locale === 'ja' ? 'normal' : 'keep-all' }}>
        {firstSentence(text.description)}
      </div>
    </Frame>
  );
}

// 결과 카드 (?quiz=&result=): 로고 + 결과
function ResultCard({ slug, result, locale }: { slug: string; result: string; locale: Locale }) {
  const quiz = getQuizBySlug(slug)!;
  const accent = COLORS[quiz.accentColor];
  const resultSize = resultFontSize(result, locale, [148, 108, 78]);
  return (
    <Frame accent={accent} locale={locale} decor={<Rings accent={accent} />}>
      <Lockup text={result} fontSize={resultSize} fontFamily={`Sora, ${textFont(locale)}`} fontWeight={800} />
    </Frame>
  );
}

// 정사각형 결과 카드 (?shape=square): 카카오톡 피드 메시지용 — 카카오 피드는 가로형 이미지를 정사각형으로 중앙 크롭해 보여주므로
// 크롭돼도 잘리지 않게 1:1 전용 레이아웃을 따로 둔다. (링크 미리보기용 가로형 OG는 그대로)
const SQUARE_SIZE = { width: 800, height: 800 };

function SquareResultCard({ slug, result, locale }: { slug: string; result: string; locale: Locale }) {
  const quiz = getQuizBySlug(slug)!;
  const accent = COLORS[quiz.accentColor];
  const resultSize = resultFontSize(result, locale, [120, 84, 60]);
  const edge = `4px solid ${accent}`;
  const bracket = (pos: CSSProperties, borders: CSSProperties) => (
    <div style={{ display: 'flex', position: 'absolute', width: 56, height: 56, ...pos, ...borders }} />
  );
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: INK,
        color: PAPER,
        fontFamily: `${textFont(locale)}, Sora`,
      }}
    >
      {bracket({ top: 36, left: 36 }, { borderTop: edge, borderLeft: edge })}
      {bracket({ top: 36, right: 36 }, { borderTop: edge, borderRight: edge })}
      {bracket({ bottom: 36, left: 36 }, { borderBottom: edge, borderLeft: edge })}
      {bracket({ bottom: 36, right: 36 }, { borderBottom: edge, borderRight: edge })}
      {/* 스캔 링 (중심 400, 255) */}
      <div style={{ display: 'flex', position: 'absolute', left: 235, top: 90, width: 330, height: 330, borderRadius: 999, border: `3px solid ${rgba(accent, 0.28)}` }} />
      <div style={{ display: 'flex', position: 'absolute', left: 290, top: 145, width: 220, height: 220, borderRadius: 999, border: `3px solid ${rgba(accent, 0.45)}` }} />
      <div style={{ display: 'flex', position: 'absolute', left: 390, top: 245, width: 20, height: 20, borderRadius: 999, backgroundColor: accent }} />
      {/* 스캔라인 */}
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          left: 36,
          right: 36,
          top: 640,
          height: 2,
          backgroundImage: `linear-gradient(90deg, ${rgba(accent, 0)}, ${rgba(accent, 0.55)}, ${rgba(accent, 0)})`,
        }}
      />
      {/* 결과 (가로 중앙) */}
      <div style={{ display: 'flex', position: 'absolute', left: 0, right: 0, top: 470, justifyContent: 'center' }}>
        <Lockup text={result} fontSize={resultSize} fontFamily={`Sora, ${textFont(locale)}`} fontWeight={800} />
      </div>
      <div style={{ display: 'flex', position: 'absolute', left: 0, right: 0, top: 690, justifyContent: 'center', fontFamily: 'Sora', fontWeight: 800, fontSize: 28, color: PAPER }}>
        {SITE_HOST}
      </div>
    </div>
  );
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const quizSlug = searchParams.get('quiz');
    const rawResult = searchParams.get('result');
    const isSquare = searchParams.get('shape') === 'square';
    const lang = searchParams.get('lang') ?? 'ko';
    const locale: Locale = isLocale(lang) && ACTIVE_LOCALES.includes(lang) ? lang : 'ko';

    // quiz가 없으면 브랜드 카드. 있는데 모르는 slug면 400
    if (quizSlug && !getQuizBySlug(quizSlug)) {
      return new Response('Invalid quiz slug', { status: 400 });
    }

    // 정해진 결과만 그린다 — 임의 문구가 우리 도메인 이미지로 찍히지 않게 (accuracy 등 그 외 파라미터는 무시)
    const result = quizSlug ? (resultDisplayLabel(quizSlug, rawResult?.trim(), getMessages(locale).results.labels) ?? '') : '';

    let card: ReactNode;
    // 정사각형은 결과 카드만 지원 (그 외에는 shape 무시하고 가로형)
    const square = isSquare && !!quizSlug && !!result;
    if (square) {
      card = <SquareResultCard slug={quizSlug!} result={result} locale={locale} />;
    } else if (quizSlug && result) {
      card = <ResultCard slug={quizSlug} result={result} locale={locale} />;
    } else if (quizSlug) {
      card = <QuizCard slug={quizSlug} locale={locale} />;
    } else {
      card = <BrandCard locale={locale} />;
    }

    return new ImageResponse(card, {
      ...(square ? SQUARE_SIZE : SIZE),
      // 같은 URL을 크롤러가 반복 요청하므로 CDN에서 1시간 캐시 (디자인 수정 시 반영 지연 최소화)
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
      fonts: [
        { name: 'Plex', data: plexMedium, weight: 500, style: 'normal' },
        { name: 'Plex', data: plexBold, weight: 700, style: 'normal' },
        { name: 'Sora', data: soraExtraBold, weight: 800, style: 'normal' },
        ...(locale === 'ja'
          ? [
              { name: 'PlexJP', data: plexJpMedium, weight: 500 as const, style: 'normal' as const },
              { name: 'PlexJP', data: plexJpBold, weight: 700 as const, style: 'normal' as const },
            ]
          : []),
      ],
    });
  } catch (e) {
    console.error('Failed to generate OG image', e);
    return new Response('Failed to generate image', { status: 500 });
  }
}
