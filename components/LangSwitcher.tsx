import React from 'react';
import Link from 'next/link';
import { ACTIVE_LOCALES, switchPath, type Locale } from '@/lib/i18n';

// 언어 이름은 번역하지 않는다 — 각 언어 사용자가 자기 글자로 알아봐야 한다
const NAMES: Record<Locale, string> = { ko: '한국어', en: 'English', ja: '日本語' };

/** path는 언어 접두어가 없는 현재 경로 (예: '/quiz/blood-type') */
export default function LangSwitcher({ locale, path }: { locale: Locale; path: string }) {
  return (
    <nav aria-label="Language" className="flex items-center gap-2 text-xs font-medium">
      {ACTIVE_LOCALES.map((target) => (
        <Link
          key={target}
          href={switchPath(path, target)}
          hrefLang={target}
          lang={target}
          aria-current={target === locale ? 'page' : undefined}
          className={`whitespace-nowrap ${target === locale ? 'text-ink' : 'text-inkfade hover:text-ink transition-colors'}`}
        >
          {NAMES[target]}
        </Link>
      ))}
    </nav>
  );
}
