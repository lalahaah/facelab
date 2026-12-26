import type { Locale } from '@/lib/i18n';
import { legalEn } from './en';
import { legalJa } from './ja';
import { legalKo, type LegalContent } from './ko';

const contents: Partial<Record<Locale, LegalContent>> = { ko: legalKo, en: legalEn, ja: legalJa };

export function getLegal(locale: Locale): LegalContent {
  return contents[locale] ?? legalKo;
}
