'use client';

import React from 'react';
import Link from 'next/link';
import { quizzes } from '@/config/quizzes';
import { AccentColor } from '@/types/quiz';
import { trackEvent } from '@/lib/analytics';
import { localePath, type Locale } from '@/lib/i18n';
import type { Messages } from '@/messages';

// Tailwind는 클래스명을 정적으로 스캔하므로 동적 조합 금지 — 색상별 클래스를 리터럴로 선언
const ACCENT_STYLES: Record<AccentColor, { text: string; bgLight: string; bgDark: string }> = {
  scan: { text: 'text-scan', bgLight: 'bg-scan/10', bgDark: 'bg-scan' },
  blood: { text: 'text-blood', bgLight: 'bg-blood/10', bgDark: 'bg-blood' },
  amber: { text: 'text-amber', bgLight: 'bg-amber/10', bgDark: 'bg-amber' },
  jade: { text: 'text-jade', bgLight: 'bg-jade/10', bgDark: 'bg-jade' },
};

function firstSentence(text: string): string {
  const idx = text.indexOf('. ');
  return idx === -1 ? text : text.slice(0, idx + 1);
}

interface OtherScansProps {
  currentSlug: string;
  locale: Locale;
  m: Messages;
}

// 결과 화면 하단 크로스 링크 — config/quizzes 목록에서 현재 퀴즈를 뺀 나머지를 자동으로 보여준다 (퀴즈 추가 시 수정 불필요)
// 내부 이동에는 utm을 붙이지 않는다 (GA4 세션 유입 출처가 덮어써짐) — 대신 cross_link_click 이벤트로 측정
export default function OtherScans({ currentSlug, locale, m }: OtherScansProps) {
  const others = quizzes.filter((quiz) => quiz.slug !== currentSlug);
  if (others.length === 0) return null;

  return (
    <section className="w-full max-w-sm mt-14" aria-labelledby="other-scans-heading">
      <h2 id="other-scans-heading" className="font-display font-bold text-base mb-3">
        {m.otherScans.heading}
      </h2>
      <ul className="flex flex-col gap-3">
        {others.map((quiz) => {
          const styles = ACCENT_STYLES[quiz.accentColor];
          const text = m.quizzes[quiz.slug];
          return (
            <li key={quiz.slug}>
              <Link
                href={localePath(locale, `/quiz/${quiz.slug}`)}
                onClick={() => trackEvent('cross_link_click', { quiz_slug: currentSlug, target_slug: quiz.slug })}
                className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 hover:-translate-y-0.5 transition-transform"
              >
                <span className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${styles.bgLight}`}>
                  <span className={`w-4 h-4 rounded-full ${styles.bgDark}`} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`catalog-tag block text-[10px] font-medium ${styles.text}`}>{quiz.labNumber}</span>
                  <span className="block font-display font-bold text-sm">{text.title}</span>
                  <span className="block text-xs text-inkfade truncate">{firstSentence(text.description)}</span>
                </span>
                <span className={`text-sm font-semibold whitespace-nowrap ${styles.text}`}>{m.common.scanStart}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
