import type { Locale } from '@/lib/i18n';
import { en } from './en';
import { ja } from './ja';
import { ko, type Messages } from './ko';

// 아직 사전이 없는 언어는 ACTIVE_LOCALES에 없어 페이지가 생성되지 않는다.
const dictionaries: Partial<Record<Locale, Messages>> = { ko, en, ja };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? ko;
}

export type { Messages };
