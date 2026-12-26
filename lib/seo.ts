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

// 퀴즈 페이지: 웹앱 설명 + FAQ + 빵부스러기
export function quizPageLd(siteUrl: string, quiz: QuizConfig, title: string, content: QuizContent) {
  const url = `${siteUrl}/quiz/${quiz.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: `FaceLab ${title}`,
        url,
        description: content.metaDescription,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Any',
        browserRequirements: 'JavaScript가 켜진 최신 웹 브라우저',
        inLanguage: 'ko',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' },
        publisher: { '@type': 'Organization', name: 'FaceLab', url: siteUrl },
      },
      {
        '@type': 'FAQPage',
        mainEntity: content.faq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
      breadcrumbLd(siteUrl, [
        { name: 'FaceLab', path: '' },
        { name: title, path: `/quiz/${quiz.slug}` },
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
