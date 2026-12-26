import type { Metadata } from 'next';
import Link from 'next/link';
import LangSwitcher from '@/components/LangSwitcher';
import { notFound } from 'next/navigation';
import { getQuizBySlug, quizzes } from '@/config/quizzes';
import { getQuizContent, getQuizResultType, listResultRoutes } from '@/config/quiz-content';
import { resultPageLd } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import type { AccentColor } from '@/types/quiz';
import { isLocale, localePath, fmt } from '@/lib/i18n';
import { getMessages } from '@/messages';

// 결과 유형 해설 페이지 (예: /quiz/blood-type/a). 빌드 때 전부 정적으로 만들고, 목록에 없는 주소는 404.
export const dynamicParams = false;

// 결과 해설 본문은 한국어만 있다. 상위 언어(params.lang)에 따라 빈 목록을 돌려주면
// Next가 16개 페이지를 모두 건너뛰므로, 상위 값과 상관없이 ko로 고정해 돌려준다.
export function generateStaticParams() {
  return listResultRoutes().map((route) => ({ ...route, lang: 'ko' }));
}

// Tailwind는 클래스명을 정적으로 스캔하므로 색상별 클래스를 리터럴로 선언
const ACCENT_STYLES: Record<AccentColor, { text: string; chip: string; bar: string; button: string; hover: string }> = {
  scan: { text: 'text-scan', chip: 'bg-scan/10 text-scan', bar: 'border-scan', button: 'bg-scan', hover: 'hover:border-scan' },
  blood: { text: 'text-blood', chip: 'bg-blood/10 text-blood', bar: 'border-blood', button: 'bg-blood', hover: 'hover:border-blood' },
  amber: { text: 'text-amber', chip: 'bg-amber/15 text-ink', bar: 'border-amber', button: 'bg-amber', hover: 'hover:border-amber' },
  jade: { text: 'text-jade', chip: 'bg-jade/10 text-jade', bar: 'border-jade', button: 'bg-jade', hover: 'hover:border-jade' },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string; result: string }>;
}): Promise<Metadata> {
  const { lang, slug, result: resultSlug } = await params;
  const quiz = getQuizBySlug(slug);
  const result = getQuizResultType(slug, resultSlug);
  if (!quiz || !result || lang !== 'ko') return { title: 'Not Found' };
  const m = getMessages(lang);
  const text = m.quizzes[quiz.slug];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  const url = `${siteUrl}/quiz/${slug}/${resultSlug}`;
  const title = fmt(m.meta.resultPageTitle, { label: result.label, quiz: text.title });
  // OG 이미지는 결과 카드(/api/og?quiz=&result=)를 그대로 재사용 (결과 이름 14자 이내)
  const ogImage = `/api/og?quiz=${quiz.slug}&result=${encodeURIComponent(result.label)}`;

  return {
    title,
    description: result.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: result.description,
      url,
      siteName: 'FaceLab',
      type: 'article',
      locale: m.meta.ogLocale,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: result.description,
      images: [ogImage],
    },
  };
}

export default async function ResultTypePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string; result: string }>;
}) {
  const { lang, slug, result: resultSlug } = await params;
  const quiz = getQuizBySlug(slug);
  const content = getQuizContent(slug);
  const result = getQuizResultType(slug, resultSlug);

  if (!quiz || !content || !result || !isLocale(lang) || lang !== 'ko') {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';
  const accent = ACCENT_STYLES[quiz.accentColor];
  const siblings = content.results.filter((r) => r.slug !== result.slug);
  const otherQuizzes = quizzes.filter((q) => q.slug !== quiz.slug);
  const m = getMessages(lang);
  const t = m.resultPage;
  const title = m.quizzes[quiz.slug].title;
  const href = (path: string) => localePath(lang, path);

  return (
    <>
      <header className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-scan"></div>
          </div>
          <Link href={href('/')} className="font-display font-bold text-lg tracking-tight">FaceLab</Link>
        </div>
        <LangSwitcher locale={lang} path={`/quiz/${slug}/${resultSlug}`} />
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-6 pb-20 flex-1 w-full text-ink">
        <nav aria-label="breadcrumb" className="text-xs text-inkfade mb-8">
          <Link href={href('/')} className="hover:text-ink">FaceLab</Link>
          <span className="mx-2">/</span>
          <Link href={href(`/quiz/${quiz.slug}`)} className="hover:text-ink">{title}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{result.label}</span>
        </nav>

        <article>
          <p className={`catalog-tag text-xs font-medium mb-2 ${accent.text}`}>[ {quiz.labNumber} · RESULT ]</p>
          <h1 className="font-display font-extrabold text-4xl tracking-tight mb-2">{result.label}</h1>
          <p className="text-lg text-inkfade mb-5">{result.headline}</p>
          <div className="flex flex-wrap gap-2 mb-8">
            {result.traits.map((trait) => (
              <span key={trait} className={`text-sm font-medium px-3 py-1 rounded-full ${accent.chip}`}>
                {trait}
              </span>
            ))}
          </div>

          <div className="space-y-5 text-inkfade leading-relaxed">
            {result.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <aside className={`mt-8 border-l-4 bg-white rounded-r-xl p-5 ${accent.bar}`}>
            <p className="text-sm font-semibold mb-1">{t.tipHeading}</p>
            <p className="text-sm text-inkfade leading-relaxed">{result.tip}</p>
          </aside>

          <p className="mt-6 text-xs text-inkfade leading-relaxed">{content.resultNote}</p>
        </article>

        <section className="mt-12 rounded-3xl bg-ink text-paper p-8 text-center">
          <p className="font-display font-bold text-xl mb-2">{t.ctaTitle}</p>
          <p className="text-sm text-paper/70 mb-5">{t.ctaBody}</p>
          <Link
            href={href(`/quiz/${quiz.slug}`)}
            className={`inline-block text-white font-semibold px-6 py-3 rounded-full text-sm hover:opacity-90 transition-opacity ${accent.button}`}
          >
            {fmt(t.ctaButton, { quiz: title })}
          </Link>
        </section>

        <section className="mt-14">
          <h2 className="font-display font-bold text-xl tracking-tight mb-4">{fmt(t.siblingsHeading, { heading: content.resultsHeading })}</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {siblings.map((r) => (
              <li key={r.slug}>
                <Link
                  href={href(`/quiz/${quiz.slug}/${r.slug}`)}
                  className={`block h-full rounded-2xl border border-line bg-white p-4 transition-colors ${accent.hover}`}
                >
                  <p className="font-semibold mb-0.5">{r.label}</p>
                  <p className="text-sm text-inkfade leading-relaxed">{r.headline}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="font-display font-bold text-xl tracking-tight mb-3">{t.otherHeading}</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {otherQuizzes.map((q) => (
              <li key={q.slug}>
                <Link href={href(`/quiz/${q.slug}`)} className="text-scan font-medium hover:underline">
                  {m.quizzes[q.slug].title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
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
      <JsonLd data={resultPageLd(siteUrl, quiz, title, result)} />
    </>
  );
}
