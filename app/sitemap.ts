import { MetadataRoute } from 'next';
import { quizzes } from '@/config/quizzes';
import { listResultRoutes } from '@/config/quiz-content';
import { ACTIVE_LOCALES, languageAlternates, localePath } from '@/lib/i18n';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';

  const quizRoutes = quizzes.map((quiz) => ({
    url: `${baseUrl}/quiz/${quiz.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // 결과 유형 해설 페이지 (정적 콘텐츠라 lastModified는 넣지 않는다 — 매 빌드마다 바뀌는 날짜는 오해를 부른다)
  const resultRoutes = listResultRoutes().map(({ slug, result }) => ({
    url: `${baseUrl}/quiz/${slug}/${result}`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // 한국어 외 언어의 주소 (결과 해설 페이지는 한국어만 있다)
  const localizedPaths = ['/', ...quizzes.map((quiz) => `/quiz/${quiz.slug}`), '/privacy', '/terms', '/about'];
  const localizedRoutes = ACTIVE_LOCALES.filter((locale) => locale !== 'ko').flatMap((locale) =>
    localizedPaths.map((path) => ({
      url: `${baseUrl}${localePath(locale, path)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      alternates: { languages: languageAlternates(baseUrl, path) },
    })),
  );

  return [
    ...localizedRoutes,
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...quizRoutes,
    ...resultRoutes,
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
