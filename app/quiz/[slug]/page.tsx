import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getQuizBySlug, quizzes } from '@/config/quizzes';
import QuizRunner from '@/components/QuizRunner';
import Link from 'next/link';

export function generateStaticParams() {
  return quizzes.map((quiz) => ({
    slug: quiz.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { result: rawResult } = await searchParams;
  const quiz = getQuizBySlug(slug);

  if (!quiz) {
    return {
      title: 'Quiz Not Found',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';

  // 공유 링크(?result=AB형)로 들어온 경우 링크 미리보기에 결과 이름을 띄운다 (OG 라우트와 같은 14자 제한)
  const result = typeof rawResult === 'string' ? Array.from(rawResult.trim()).slice(0, 14).join('') : '';
  const ogImage = result
    ? `/api/og?quiz=${quiz.slug}&result=${encodeURIComponent(result)}`
    : `/api/og?quiz=${quiz.slug}`;
  const pageTitle = result ? `${result} — FaceLab ${quiz.title} 결과` : `${quiz.title} - FaceLab`;
  const pageDescription = result ? `${quiz.description} 사진 한 장으로 나도 해보기.` : quiz.description;

  // 페이지의 openGraph/twitter는 레이아웃 값을 통째로 덮어쓰므로 siteName/type/images를 다시 지정
  return {
    title: pageTitle,
    description: pageDescription,
    // 결과/UTM이 붙은 주소는 모두 기본 퀴즈 주소로 정규화 (중복 색인 방지)
    alternates: { canonical: `${siteUrl}/quiz/${slug}` },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: `${siteUrl}/quiz/${slug}`,
      siteName: 'FaceLab',
      type: 'website',
      locale: 'ko_KR',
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const quiz = getQuizBySlug(slug);

  if (!quiz) {
    notFound();
  }

  return (
    <>
      <header className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-scan"></div>
          </div>
          <Link href="/" className="font-display font-bold text-lg tracking-tight">FaceLab</Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto flex-1">
        <QuizRunner quiz={quiz} />
      </main>
    </>
  );
}
