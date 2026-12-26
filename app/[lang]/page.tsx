import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import LangSwitcher from '@/components/LangSwitcher';
import { notFound } from 'next/navigation';
import { isLocale, languageAlternates, localePath } from '@/lib/i18n';
import { getMessages } from '@/messages';
import ViewfinderFrame from '@/components/ViewfinderFrame';
import QuizCard from '@/components/QuizCard';
import { quizzes } from '@/config/quizzes';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  return {
    alternates: {
      canonical: lang === 'ko' ? siteUrl : `${siteUrl}${localePath(lang, '/')}`,
      languages: languageAlternates(siteUrl, '/'),
    },
  };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = getMessages(lang);
  const t = m.home;
  const href = (path: string) => localePath(lang, path);

  return (
    <>
      {/* NAV */}
      <header className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-scan"></div>
          </div>
          <span className="font-display font-bold text-lg tracking-tight">FaceLab</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm text-inkfade font-medium">
          <Link href={href('/quiz/blood-type')} className="hover:text-ink transition-colors">{t.navBlood}</Link>
          <Link href={href('/quiz/age-estimate')} className="hover:text-ink transition-colors">{t.navAge}</Link>
          <Link href={href('/quiz/face-reading')} className="hover:text-ink transition-colors">{t.navFace}</Link>
          <Link href="#how" className="hover:text-ink transition-colors">{t.navHow}</Link>
        </nav>
        <div className="flex items-center gap-4">
          <LangSwitcher locale={lang} path="/" />
          <Link href="#catalog" className="text-sm font-semibold bg-ink text-paper px-3 sm:px-4 py-2 max-[379px]:hidden rounded-full hover:opacity-85 transition-opacity whitespace-nowrap">
            {t.navStart}
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pt-10 md:pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="catalog-tag text-xs text-scan font-medium mb-4">[ FACELAB · SCAN LAB ]</p>
          <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-[1.15] tracking-tight">
            {t.heroLine1}<br />{t.heroLine2}
          </h1>
          <p className="mt-5 text-inkfade text-base md:text-lg leading-relaxed max-w-md">
            {t.heroBody}<span className="text-ink font-medium">{t.heroBodyStrong}</span>
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Link href="#catalog" className="bg-scan text-white font-semibold px-6 py-3.5 rounded-full text-sm whitespace-nowrap hover:opacity-90 transition-opacity">
              {t.heroCta}
            </Link>
            <span className="text-xs text-inkfade catalog-tag">{t.heroTag}</span>
          </div>
        </div>

        <ViewfinderFrame caption={t.viewfinderCaption}>
          <svg width="140" height="140" viewBox="0 0 140 140" fill="none" className="text-line">
            <circle cx="70" cy="55" r="30" stroke="currentColor" strokeWidth="2" />
            <path d="M25 130c5-30 22-45 45-45s40 15 45 45" stroke="currentColor" strokeWidth="2" />
          </svg>
        </ViewfinderFrame>
      </section>

      {/* CATALOG */}
      <section id="catalog" className="max-w-6xl mx-auto px-6 md:px-10 py-16 border-t border-line">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="catalog-tag text-xs text-inkfade mb-2">[ CATALOG ]</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl tracking-tight">{t.catalogTitle}</h2>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <QuizCard
              key={quiz.slug}
              labNumber={quiz.labNumber}
              accentColor={quiz.accentColor}
              title={m.quizzes[quiz.slug].title}
              description={m.quizzes[quiz.slug].description}
              href={href(`/quiz/${quiz.slug}`)}
              cta={m.common.scanStart}
            />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="max-w-6xl mx-auto px-6 md:px-10 py-16 border-t border-line">
        <p className="catalog-tag text-xs text-inkfade mb-2">[ PROCESS ]</p>
        <h2 className="font-display font-bold text-2xl md:text-3xl tracking-tight mb-10">{t.howTitle}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {t.steps.map((step, i) => (
            <div key={step.title}>
              <p className="font-mono text-scan text-sm mb-2">{`0${i + 1}`}</p>
              <h3 className="font-semibold mb-1">{step.title}</h3>
              <p className="text-sm text-inkfade leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RESULT PREVIEW */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-16 border-t border-line grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="catalog-tag text-xs text-inkfade mb-2">[ SHARE CARD PREVIEW ]</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl tracking-tight mb-4">{t.previewTitle}</h2>
          <p className="text-inkfade text-sm leading-relaxed max-w-sm">
            {t.previewBody}
          </p>
        </div>
        <div className="w-48 mx-auto aspect-[9/16] rounded-3xl bg-ink text-paper p-5 flex flex-col justify-between shadow-xl">
          <p className="catalog-tag text-[10px] text-scan">FACELAB · LAB-01</p>
          <div className="text-center">
            <p className="text-xs text-paper/60 mb-1">{t.previewIntro}</p>
            <p className="font-display font-extrabold text-4xl">{t.previewResult}</p>
            <p className="text-xs text-paper/60 mt-2">{t.previewMatch}</p>
          </div>
          <p className="catalog-tag text-[9px] text-paper/50 text-center">FaceLab</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row justify-between gap-4 text-xs text-inkfade">
          <p>{m.common.footerNote}</p>
          <div className="flex gap-5">
            <Link href={href('/privacy')} className="hover:text-ink">{m.common.privacy}</Link>
            <Link href={href('/terms')} className="hover:text-ink">{m.common.terms}</Link>
            <Link href={href('/about')} className="hover:text-ink">{m.common.about}</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
