import type { QuizContent, QuizResultType } from '@/types/quiz';
import { bloodTypeContent } from './blood-type';
import { ageEstimateContent } from './age-estimate';
import { faceReadingContent } from './face-reading';

// 퀴즈 slug → SEO 콘텐츠. 새 퀴즈를 추가할 때 여기에 한 줄을 더하면 퀴즈 페이지에 설명/FAQ가 붙고
// 결과 유형 페이지(/quiz/<slug>/<result>)와 사이트맵 항목이 자동으로 생긴다. 등록하지 않아도 퀴즈는 동작한다(콘텐츠만 없음).
// 서버 컴포넌트에서만 import 할 것 (클라이언트 컴포넌트가 import 하면 본문이 JS 번들에 실린다).
const contents: Record<string, QuizContent> = {
  'blood-type': bloodTypeContent,
  'age-estimate': ageEstimateContent,
  'face-reading': faceReadingContent,
};

export function getQuizContent(slug: string): QuizContent | undefined {
  return contents[slug];
}

export function getQuizResultType(quizSlug: string, resultSlug: string): QuizResultType | undefined {
  return contents[quizSlug]?.results.find((r) => r.slug === resultSlug);
}

// generateStaticParams / sitemap 용 — 결과 유형 페이지의 모든 경로
export function listResultRoutes(): { slug: string; result: string }[] {
  return Object.entries(contents).flatMap(([slug, content]) =>
    content.results.map((r) => ({ slug, result: r.slug })),
  );
}
