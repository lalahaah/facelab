import React from 'react';
import Link from 'next/link';
import type { QuizConfig } from '@/config/quizzes';
import { localePath, type Locale } from '@/lib/i18n';
import type { Messages } from '@/messages';
import type { AccentColor, QuizContent as QuizContentData } from '@/types/quiz';

// 서버 컴포넌트 — 퀴즈 페이지 하단의 설명/진행 방식/결과 유형 링크/FAQ.
// 본문 데이터는 config/quiz-content/*.ts. 클라이언트 컴포넌트에서 import 하지 말 것(본문이 JS 번들에 실림).
// Tailwind는 클래스명을 정적으로 스캔하므로 색상별 클래스를 리터럴로 선언한다.
const ACCENT_STYLES: Record<AccentColor, { text: string; chip: string; hover: string }> = {
  scan: { text: 'text-scan', chip: 'bg-scan/10 text-scan', hover: 'hover:border-scan' },
  blood: { text: 'text-blood', chip: 'bg-blood/10 text-blood', hover: 'hover:border-blood' },
  amber: { text: 'text-amber', chip: 'bg-amber/15 text-ink', hover: 'hover:border-amber' },
  jade: { text: 'text-jade', chip: 'bg-jade/10 text-jade', hover: 'hover:border-jade' },
};

export default function QuizContent({
  quiz,
  content,
  locale,
  m,
}: {
  quiz: QuizConfig;
  content: QuizContentData;
  locale: Locale;
  m: Messages;
}) {
  const accent = ACCENT_STYLES[quiz.accentColor];

  return (
    <div className="max-w-3xl mx-auto px-6 pb-20 pt-12 border-t border-line space-y-14 text-ink">
      <section>
        <p className={`catalog-tag text-xs font-medium mb-2 ${accent.text}`}>[ {quiz.labNumber} · GUIDE ]</p>
        <h2 className="font-display font-bold text-2xl tracking-tight mb-4">{content.introHeading}</h2>
        <div className="space-y-4 text-inkfade leading-relaxed">
          {content.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {content.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="font-display font-bold text-2xl tracking-tight mb-4">{section.heading}</h2>
          {section.paragraphs && (
            <div className="space-y-4 text-inkfade leading-relaxed">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          {section.items && (
            <div className={`grid gap-5 ${section.paragraphs ? 'mt-6' : ''}`}>
              {section.items.map((item) => (
                <div key={item.title}>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-inkfade leading-relaxed whitespace-pre-line">{item.body}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}

      <section>
        <h2 className="font-display font-bold text-2xl tracking-tight mb-2">{content.resultsHeading}</h2>
        <p className="text-inkfade leading-relaxed mb-6">{content.resultsIntro}</p>
        <ul className="grid sm:grid-cols-2 gap-4">
          {content.results.map((result) => (
            <li key={result.slug}>
              <Link
                href={localePath(locale, `/quiz/${quiz.slug}/${result.slug}`)}
                className={`block h-full rounded-2xl border border-line bg-white p-5 transition-colors ${accent.hover}`}
              >
                <p className="font-display font-bold text-lg mb-1">{result.label}</p>
                <p className="text-sm text-inkfade leading-relaxed mb-3">{result.headline}</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.traits.map((trait) => (
                    <span key={trait} className={`text-xs font-medium px-2 py-0.5 rounded-full ${accent.chip}`}>
                      {trait}
                    </span>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display font-bold text-2xl tracking-tight mb-4">{m.quizContent.faqHeading}</h2>
        <div className="divide-y divide-line border-y border-line">
          {content.faq.map((item) => (
            <details key={item.question} className="group py-4">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span aria-hidden="true" className={`text-xl leading-none transition-transform group-open:rotate-45 ${accent.text}`}>
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-inkfade leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-xs text-inkfade leading-relaxed">{m.quizzes[quiz.slug].disclaimer}</p>
    </div>
  );
}
