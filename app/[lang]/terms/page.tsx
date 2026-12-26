import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LegalPage from '@/components/LegalPage';
import { getLegal } from '@/content/legal';
import { isLocale, languageAlternates, localePath } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  return {
    alternates: { canonical: `${siteUrl}${localePath(lang, '/terms')}`, languages: languageAlternates(siteUrl, '/terms') },
  };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalPage locale={lang} path="/terms" doc={getLegal(lang).terms} />;
}
