import type { QuizConfig } from '@/config/quizzes';
import type { QuizContent, QuizResultType } from '@/types/quiz';

// 구조화 데이터(JSON-LD) 빌더. 순수 함수라 서버/클라이언트 어디서든 쓸 수 있지만, 본문 데이터를 받으므로 서버에서만 호출할 것.
// 평점(aggregateRating)·리뷰는 실제 데이터가 없으므로 넣지 않는다.

type Crumb = { name: string; path: string };

export function breadcrumbLd(siteUrl: string, crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${siteUrl}${c.path}`,
    })),
  };
}

// 퀴즈 페이지: 웹앱 설명 + FAQ(본문이 있는 언어만) + 빵부스러기
export function quizPageLd(
  siteUrl: string,
  quiz: QuizConfig,
  page: {
    path: string; // 이 언어의 퀴즈 경로
    homePath: string; // 이 언어의 홈 경로 (한국어는 '')
    title: string;
    description: string;
    meta: { inLanguage: string; priceCurrency: string; browserRequirements: string };
    faq?: QuizContent['faq'];
  },
) {
  const faq = page.faq && {
    '@type': 'FAQPage',
    mainEntity: page.faq.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: `FaceLab ${page.title}`,
        url: `${siteUrl}${page.path}`,
        description: page.description,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Any',
        browserRequirements: page.meta.browserRequirements,
        inLanguage: page.meta.inLanguage,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: page.meta.priceCurrency },
        publisher: { '@type': 'Organization', name: 'FaceLab', url: siteUrl },
      },
      ...(faq ? [faq] : []),
      breadcrumbLd(siteUrl, [
        { name: 'FaceLab', path: page.homePath },
        { name: page.title, path: page.path },
      ]),
    ],
  };
}

// 결과 유형 페이지: 빵부스러기
export function resultPageLd(siteUrl: string, quiz: QuizConfig, title: string, result: QuizResultType) {
  return breadcrumbLd(siteUrl, [
    { name: 'FaceLab', path: '' },
    { name: title, path: `/quiz/${quiz.slug}` },
    { name: result.label, path: `/quiz/${quiz.slug}/${result.slug}` },
  ]);
}
