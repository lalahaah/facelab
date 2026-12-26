// 분석 결과의 언어 무관 키와 판정식. 런타임 import 없이 유지한다(node:test에서 그대로 불러온다).
// 판정 구간·해시식을 바꾸면 같은 사진의 결과가 달라진다.

export type BloodKey = 'a' | 'b' | 'o' | 'ab';
export type AgeKey = 'teens' | 'twenties' | 'thirties' | 'forties-plus';
export const FACE_KEYS = ['intellectual', 'gentle', 'charismatic', 'friendly', 'elegant', 'cheerful', 'mysterious', 'warm'] as const;
export type FaceKey = (typeof FACE_KEYS)[number];
export type ResultKey = BloodKey | AgeKey | FaceKey;
export type Tier = 'common' | 'uncommon' | 'rare';
export type FeatureBin = 'low' | 'mid' | 'high';
export type Bins = { eye: FeatureBin; nose: FeatureBin; mouth: FeatureBin; shape: FeatureBin };
export type LabelTable = Record<string, Record<string, string>>;

export const CLOSING_COUNT = 4;

// 한국어 결과 이름. 화면(ko), Firestore·GA4 기록, 기존 공유 링크 해석에 쓴다 — 바꾸지 말 것.
export const KO_LABELS: LabelTable = {
  'blood-type': { a: 'A형', b: 'B형', o: 'O형', ab: 'AB형' },
  'age-estimate': { teens: '10대이하', twenties: '20대', thirties: '30대', 'forties-plus': '40대이상' },
  'face-reading': {
    intellectual: '지적인 상',
    gentle: '온화한 상',
    charismatic: '카리스마 상',
    friendly: '친근한 상',
    elegant: '우아한 상',
    cheerful: '쾌활한 상',
    mysterious: '신비로운 상',
    warm: '다정한 상',
  },
};

// 결과 해설 페이지가 공유 이미지에 넘기는 띄어쓰기 표기
const KO_ALIASES: LabelTable = {
  'age-estimate': { '10대 이하': 'teens', '40대 이상': 'forties-plus' },
};

export function bloodFromHash(hash1: number, hash2: number): {
  key: BloodKey;
  accuracy: number;
  rarityTier: Tier;
  statValues: [number, number, number];
} {
  const score = Math.abs(hash1) % 100;
  const [key, rarityTier]: [BloodKey, Tier] =
    score <= 33 ? ['a', 'common'] : score <= 60 ? ['o', 'common'] : score <= 89 ? ['b', 'uncommon'] : ['ab', 'rare'];
  const stat = (factor: number) => 40 + (Math.abs(factor === 1 ? hash2 : Math.imul(hash2, factor)) % 59);
  return { key, rarityTier, accuracy: 70 + (Math.abs(hash2) % 25), statValues: [stat(1), stat(31), stat(17)] };
}

/** Teachable Machine 모델의 클래스 이름(public/models/age-estimate/metadata.json) → 키 */
export function ageKeyFromClass(className: string): AgeKey | null {
  const entry = Object.entries(KO_LABELS['age-estimate']).find(([, label]) => label === className);
  return entry ? (entry[0] as AgeKey) : null;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function faceFromBins(bins: Bins): { key: FaceKey; closingIndex: number; rarityTier: Tier } {
  const all = [bins.eye, bins.nose, bins.mouth, bins.shape];
  const hash = hashString(all.join('-'));
  const distinct = all.filter((bin) => bin !== 'mid').length;
  return {
    key: FACE_KEYS[hash % FACE_KEYS.length],
    closingIndex: (hash >> 2) % CLOSING_COUNT,
    rarityTier: distinct >= 3 ? 'rare' : distinct === 2 ? 'uncommon' : 'common',
  };
}

/** 공유 링크의 ?result= 값 → 키. 새 링크는 키, 이미 공유된 링크는 한국어 이름이 들어온다. */
export function parseResultParam(quizSlug: string, raw: string | null | undefined): ResultKey | null {
  if (!raw || !Object.hasOwn(KO_LABELS, quizSlug)) return null;
  const labels = KO_LABELS[quizSlug];
  if (Object.hasOwn(labels, raw)) return raw as ResultKey;
  const byLabel = Object.keys(labels).find((key) => labels[key] === raw);
  if (byLabel) return byLabel as ResultKey;
  const aliases = KO_ALIASES[quizSlug];
  return aliases && Object.hasOwn(aliases, raw) ? (aliases[raw] as ResultKey) : null;
}

/** 링크 미리보기에 보여줄 이름. 알려진 한국어 표기로 들어오면 그 표기를 유지한다. */
export function resultDisplayLabel(quizSlug: string, raw: string | null | undefined, labels: LabelTable): string | null {
  const key = parseResultParam(quizSlug, raw);
  if (!key) return null;
  if (labels === KO_LABELS && raw !== key) return raw!;
  return labels[quizSlug][key];
}
