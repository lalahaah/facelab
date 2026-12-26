import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getQuizBySlug, quizzes } from '@/config/quizzes';
import { getQuizContent } from '@/config/quiz-content';
import { quizPageLd } from '@/lib/seo';
import QuizRunner from '@/components/QuizRunner';
import QuizContent from '@/components/QuizContent';
import JsonLd from '@/components/JsonLd';
import Link from 'next/link';
import LangSwitcher from '@/components/LangSwitcher';
import { isLocale, languageAlternates, localePath, fmt } from '@/lib/i18n';
import { getMessages } from '@/messages';
import { parseResultParam, resultDisplayLabel } from '@/lib/results/keys';

export function generateStaticParams() {
  return quizzes.map((quiz) => ({
    slug: quiz.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const { result: rawResult } = await searchParams;
  const quiz = getQuizBySlug(slug);

  if (!isLocale(lang)) return {};
  const m = getMessages(lang);

  if (!quiz) {
    return {
      title: m.meta.quizNotFound,
    };
  }

  const text = m.quizzes[quiz.slug];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  const pageUrl = `${siteUrl}${localePath(lang, `/quiz/${slug}`)}`;

  const content = lang === 'ko' ? getQuizContent(slug) : undefined;

  // 공유 링크(?result=ab, 예전 링크는 ?result=AB형)로 들어오면 미리보기에 결과 이름을 띄운다. 모르는 값은 무시한다
  const raw = typeof rawResult === 'string' ? rawResult.trim() : '';
  const resultKey = parseResultParam(quiz.slug, raw);
  const langParam = lang === 'ko' ? '' : `&lang=${lang}`;
  const result = resultDisplayLabel(quiz.slug, raw, m.results.labels);
  const ogImage = resultKey
    ? `/api/og?quiz=${quiz.slug}&result=${encodeURIComponent(raw)}${langParam}`
    : `/api/og?quiz=${quiz.slug}${langParam}`;
  // 기본 주소는 검색 노출용 제목/설명(콘텐츠 config), 공유 링크(?result=)는 결과 이름 중심 제목
  const pageTitle = result
    ? fmt(m.meta.quizResultTitle, { result, quiz: text.title })
    : content?.metaTitle ?? fmt(m.meta.quizFallbackTitle, { quiz: text.title });
  const pageDescription = result
    ? fmt(m.meta.quizResultDescription, { description: text.description })
    : content?.metaDescription ?? text.description;

  // 페이지의 openGraph/twitter는 레이아웃 값을 통째로 덮어쓰므로 siteName/type/images를 다시 지정
  return {
    title: pageTitle,
    description: pageDescription,
    // 결과/UTM이 붙은 주소는 모두 기본 퀴즈 주소로 정규화 (중복 색인 방지)
    alternates: { canonical: pageUrl, languages: languageAlternates(siteUrl, `/quiz/${slug}`) },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      siteName: 'FaceLab',
      type: 'website',
      locale: m.meta.ogLocale,
      images: [{ url: ogImage, width: 1200, height: 630, alt: pageTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [ogImage],
    },
  };
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const quiz = getQuizBySlug(slug);

  if (!quiz || !isLocale(lang)) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  const content = lang === 'ko' ? getQuizContent(slug) : undefined;
  const m = getMessages(lang);

  return (
    <>
      <header className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-scan"></div>
          </div>
          <Link href={localePath(lang, '/')} className="font-display font-bold text-lg tracking-tight">FaceLab</Link>
        </div>
        <LangSwitcher locale={lang} path={`/quiz/${slug}`} />
      </header>
      <main className="max-w-6xl mx-auto flex-1">
        <QuizRunner quiz={quiz} locale={lang} m={m} />
        {content && <QuizContent quiz={quiz} content={content} locale={lang} m={m} />}
        {!content && (
          <section className="max-w-3xl mx-auto px-6 pb-20 pt-12 border-t border-line text-sm text-inkfade leading-relaxed space-y-3">
            <p>{m.quizzes[quiz.slug].intro.join(lang === 'ja' ? '' : ' ')}</p>
            <p className="text-xs">{m.quizzes[quiz.slug].disclaimer}</p>
          </section>
        )}
      </main>
      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row justify-between gap-4 text-xs text-inkfade">
          <p>{m.common.footerNote}</p>
          <div className="flex gap-5">
            <Link href={localePath(lang, '/privacy')} className="hover:text-ink">{m.common.privacy}</Link>
            <Link href={localePath(lang, '/terms')} className="hover:text-ink">{m.common.terms}</Link>
            <Link href={localePath(lang, '/about')} className="hover:text-ink">{m.common.about}</Link>
          </div>
        </div>
      </footer>
      <JsonLd
        data={quizPageLd(siteUrl, quiz, {
          path: localePath(lang, `/quiz/${quiz.slug}`),
          homePath: lang === 'ko' ? '' : localePath(lang, '/'),
          title: m.quizzes[quiz.slug].title,
          description: content?.metaDescription ?? m.quizzes[quiz.slug].description,
          meta: m.meta,
          faq: content?.faq,
        })}
      />
    </>
  );
}
