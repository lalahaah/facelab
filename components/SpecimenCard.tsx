import React, { forwardRef } from 'react';
import { QuizConfig } from '@/config/quizzes';
import { AccentColor } from '@/types/quiz';
import type { Messages } from '@/messages';
import type { Locale } from '@/lib/i18n';

// CSS 변수(--color-*)가 @theme inline 때문에 출력되지 않으므로 hex 폴백을 함께 지정
const ACCENT_HEX: Record<AccentColor, string> = {
  blood: '#E63950',
  amber: '#F2A93C',
  jade: '#1FA37D',
  scan: '#2D5BFF',
};

// 카드 하단에 새길 사이트 주소 — NEXT_PUBLIC_SITE_URL에서 자동 추출 (도메인 변경 시 코드 수정 불필요)
// 반드시 process.env.NEXT_PUBLIC_SITE_URL 직접 참조여야 빌드 시 인라인됨 (동적 접근 금지)
const SITE_HOST = (process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app')
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

interface SpecimenCardProps {
  imageUrl?: string;
  quiz: QuizConfig;
  m: Messages;
  locale: Locale;
  label?: string;
  title?: string;
  accuracy?: number;
  rarityText?: string;
  cardNumber: string;
  stats?: { label: string; value: number }[];
  paragraphs?: string[];
  rarityTier: 'common' | 'uncommon' | 'rare';
}

const SpecimenCard = forwardRef<HTMLDivElement, SpecimenCardProps>(
  ({ imageUrl, quiz, m, locale, label, title, accuracy, rarityText, cardNumber, stats, paragraphs, rarityTier }, ref) => {
    
    const starCount = rarityTier === 'common' ? 1 : rarityTier === 'uncommon' ? 2 : 3;
    const accentVar = `var(--color-${quiz.accentColor}, ${ACCENT_HEX[quiz.accentColor] ?? ACCENT_HEX.scan})`;
    const displayTitle = title || label;

    return (
      <div 
        ref={ref}
        className="relative w-full max-w-[320px] min-h-[448px] rounded-2xl bg-ink text-paper p-5 flex flex-col mx-auto overflow-hidden shadow-2xl border-[3px]"
        style={{ borderColor: accentVar }}
      >
        {/* Holographic overlay for rare */}
        {rarityTier === 'rare' && (
          <div className="absolute inset-0 z-50 pointer-events-none opacity-20 holographic-overlay mix-blend-screen" />
        )}

        {/* Top bar */}
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-line/20">
          <span className="catalog-tag text-[10px]" style={{ color: accentVar }}>
            FACELAB SPECIMEN
          </span>
          <span className="font-mono text-xs text-paper/70">
            No.{cardNumber}
          </span>
        </div>

        {/* Stars */}
        <div className="flex justify-center mb-4 gap-1 text-sm">
          {[1, 2, 3].map((star) => (
            <span 
              key={star} 
              style={{ color: star <= starCount ? accentVar : 'rgba(245, 246, 242, 0.2)' }}
            >
              ★
            </span>
          ))}
        </div>

        {/* Image */}
        <div className="flex justify-center mb-5">
          <div 
            className="w-1/2 aspect-square rounded-xl overflow-hidden shadow-inner flex items-center justify-center bg-paper/10"
            style={{ boxShadow: `0 0 0 2px ${accentVar}` }}
          >
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={imageUrl} 
                alt="Specimen" 
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="text-paper/20 text-xs">No Image</div>
            )}
          </div>
        </div>

        {/* Result Label / Title */}
        <div className="text-center mb-5">
          {/* 한글이 든 요소에는 letter-spacing(tracking-*)을 쓰지 않는다: html2canvas-pro가 자간이 있으면
              글자별로 그리면서 한글만 ideographic baseline으로 옮겨, 크롬 계열 캡처에서 한글이 위로 뜬다 */}
          <p className={`font-display font-black mb-1 leading-tight ${displayTitle && displayTitle.length > 4 ? 'text-3xl' : 'text-5xl'}`}>
            {displayTitle}
          </p>
          {accuracy !== undefined && (
            <p className="text-xs font-mono text-paper/60">
              {`${m.card.match} `}<span className="tracking-wider">{accuracy}%</span>
            </p>
          )}
        </div>

        {/* Stats or Paragraphs */}
        {paragraphs && paragraphs.length > 0 ? (
          <div className="flex-1 flex flex-col gap-2.5 justify-center mb-5 text-xs text-paper/85 leading-relaxed text-left">
            {paragraphs.map((para, i) => (
              <p 
                key={i} 
                className={i === paragraphs.length - 1 ? 'text-[11px] text-paper/60 italic pt-2 border-t border-line/10' : ''}
              >
                {para}
              </p>
            ))}
          </div>
        ) : stats ? (
          <div className="flex-1 flex flex-col gap-3 justify-center mb-4">
            {stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className={`font-mono text-[10px] ${locale === 'ko' ? 'w-12' : 'w-16'} text-right text-paper/60`}>{stat.label}</span>
                <div className="flex-1 h-1.5 bg-paper/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${stat.value}%`,
                      backgroundColor: accentVar,
                      animation: `growWidth 1s ease-out forwards`,
                      transformOrigin: 'left'
                    }}
                  />
                </div>
                <span className="font-mono text-[10px] w-6 text-paper/80">{stat.value}</span>
              </div>
            ))}
          </div>
        ) : null}

        {/* Footer */}
        <div className="mt-auto text-center pt-4 border-t border-line/20">
          <p className="catalog-tag text-[9px] text-paper/50 mb-1">FaceLab</p>
          {rarityText && <p className="text-[11px] text-paper/80 font-medium">{rarityText}</p>}
          {/* 한 줄을 단일 폰트로 유지 + 자간 없음(위 주석 참고) */}
          <p className="mt-2.5 text-[11px] font-semibold" style={{ color: accentVar }}>
            {`${m.card.cta} → ${SITE_HOST}`}
          </p>
        </div>
      </div>
    );
  }
);

SpecimenCard.displayName = 'SpecimenCard';
export default SpecimenCard;
