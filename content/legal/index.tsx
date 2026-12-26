import type { Locale } from '@/lib/i18n';
import { legalKo, type LegalContent } from './ko';

const contents: Partial<Record<Locale, LegalContent>> = { ko: legalKo };

export function getLegal(locale: Locale): LegalContent {
  return contents[locale] ?? legalKo;
}
