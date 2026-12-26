import React from 'react';
import { notFound } from 'next/navigation';
import LegalPage from '@/components/LegalPage';
import { getLegal } from '@/content/legal';
import { isLocale } from '@/lib/i18n';

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalPage locale={lang} doc={getLegal(lang).privacy} />;
}
