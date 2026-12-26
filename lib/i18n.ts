// 다국어 공통 유틸. 외부 import 없이 유지한다(node:test에서 그대로 불러온다).

export const LOCALES = ['ko', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

// 실제로 페이지를 생성·노출하는 언어. 사전이 준비되면 여기에 추가한다.
export const ACTIVE_LOCALES: Locale[] = ['ko', 'en', 'ja'];

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** 언어 없는 경로('/quiz/x')를 해당 언어의 주소로. 한국어는 접두어가 없다. */
export function localePath(locale: Locale, path: string): string {
  if (locale === 'ko') return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** '{name}' 자리를 채운다. 값이 없는 자리는 그대로 둔다. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : match));
}

/**
 * 언어 전환 버튼의 목적지. 결과 해설 페이지(/quiz/<퀴즈>/<결과>)는 한국어에만 있어,
 * 다른 언어로 바꾸면 해당 퀴즈 페이지로 보낸다.
 */
export function switchPath(path: string, target: Locale): string {
  const resultPage = path.match(/^(\/quiz\/[^/]+)\/[^/]+$/);
  return localePath(target, resultPage && target !== 'ko' ? resultPage[1] : path);
}

/** hreflang 목록. x-default는 한국어. */
export function languageAlternates(siteUrl: string, path: string): Record<string, string> {
  const url = (locale: Locale) => (locale === 'ko' && path === '/' ? siteUrl : `${siteUrl}${localePath(locale, path)}`);
  return Object.fromEntries([...ACTIVE_LOCALES.map((l) => [l, url(l)]), ['x-default', url('ko')]]);
}

export type ShareChannel = 'x' | 'facebook' | 'threads' | 'line' | 'copy' | 'kakao';

// 언어별 공유 채널 (모바일의 기기 공유창과 이미지 저장은 모든 언어 공통)
export const SHARE_CHANNEL_IDS: Record<Locale, ShareChannel[]> = {
  ko: ['x', 'facebook', 'threads', 'copy', 'kakao'],
  en: ['x', 'facebook', 'threads', 'copy'],
  ja: ['line', 'x', 'copy'],
};
