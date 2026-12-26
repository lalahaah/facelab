import React from 'react';
import Link from 'next/link';
import type { LegalDoc } from '@/content/legal/ko';
import { localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import LangSwitcher from './LangSwitcher';

// About·개인정보처리방침·이용약관의 공통 틀 (서버 컴포넌트)
export default function LegalPage({ locale, path, doc }: { locale: Locale; path: string; doc: LegalDoc }) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <div className="flex justify-end mb-6">
        <LangSwitcher locale={locale} path={path} />
      </div>
      <div className="mb-10">
        <p className="catalog-tag text-xs text-scan font-medium mb-2">[ {doc.eyebrow} ]</p>
        <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-ink">{doc.title}</h1>
      </div>

      <div className="space-y-8 text-inkfade font-body leading-relaxed">{doc.body}</div>

      <div className="mt-16 text-sm text-inkfade">
        <Link href={localePath(locale, '/')} className="hover:text-ink transition-colors">
          {getMessages(locale).common.backHome}
        </Link>
      </div>
    </main>
  );
}
