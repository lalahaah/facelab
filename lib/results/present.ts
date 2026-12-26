// 분석 결과(키) → 결과 카드가 그리는 문구. 런타임 import는 상대 경로만 쓴다(node:test).
import { fmt } from '../i18n.ts';
import type { Messages } from '../../messages/ko.ts';
import type { AgeKey, Bins, BloodKey, FaceKey, ResultKey, Tier } from './keys.ts';

export interface Prediction {
  key: ResultKey;
  cardNumber: string;
  rarityTier: Tier;
  accuracy?: number; // 혈액형·나이
  statValues?: number[]; // 혈액형
  stats?: { key: AgeKey; value: number }[]; // 나이
  bins?: Bins; // 관상
  closingIndex?: number; // 관상
}

export interface ResultView {
  label?: string;
  title?: string;
  accuracy?: number;
  rarityText?: string;
  stats?: { label: string; value: number }[];
  paragraphs?: string[];
}

export function presentResult(m: Messages, quizSlug: string, p: Prediction): ResultView {
  const r = m.results;

  if (quizSlug === 'face-reading') {
    const bins = p.bins!;
    return {
      title: r.labels[quizSlug][p.key as FaceKey],
      paragraphs: [
        r.face.eye[bins.eye],
        r.face.nose[bins.nose],
        r.face.mouth[bins.mouth],
        r.face.shape[bins.shape],
        r.face.closing[p.closingIndex!],
      ],
    };
  }

  const label = r.labels[quizSlug][p.key];

  if (quizSlug === 'age-estimate') {
    return {
      label,
      accuracy: p.accuracy,
      rarityText: fmt(r.ageRarity, { n: p.accuracy! }),
      stats: p.stats!.map((s) => ({ label: r.labels[quizSlug][s.key], value: s.value })),
    };
  }

  const blood = r.blood[p.key as BloodKey];
  return {
    label,
    accuracy: p.accuracy,
    rarityText: blood.rarity,
    stats: blood.stats.map((name, i) => ({ label: name, value: p.statValues![i] })),
  };
}
