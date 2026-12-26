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
    alternates: { canonical: `${siteUrl}${localePath(lang, '/privacy')}`, languages: languageAlternates(siteUrl, '/privacy') },
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalPage locale={lang} path="/privacy" doc={getLegal(lang).privacy} />;
}
