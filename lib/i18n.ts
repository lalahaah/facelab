// 다국어 공통 유틸. 외부 import 없이 유지한다(node:test에서 그대로 불러온다).

export const LOCALES = ['ko', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

// 실제로 페이지를 생성·노출하는 언어. 사전이 준비되면 여기에 추가한다.
export const ACTIVE_LOCALES: Locale[] = ['ko'];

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
