import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageKeyFromClass, bloodFromHash, FACE_KEYS, faceFromBins, KO_LABELS, parseResultParam, resultDisplayLabel } from '../lib/results/keys.ts';
import { presentResult } from '../lib/results/present.ts';
import { ko } from '../messages/ko.ts';

test('혈액형 판정 구간은 그대로다', () => {
  assert.equal(bloodFromHash(33, 0).key, 'a');
  assert.equal(bloodFromHash(34, 0).key, 'o');
  assert.equal(bloodFromHash(61, 0).key, 'b');
  assert.equal(bloodFromHash(90, 0).key, 'ab');
  assert.equal(bloodFromHash(-90, 0).rarityTier, 'rare');
  assert.equal(bloodFromHash(61, 0).rarityTier, 'uncommon');
  assert.equal(bloodFromHash(0, 26).accuracy, 71);
  assert.deepEqual(bloodFromHash(0, 0).statValues, [40, 40, 40]);
});

test('나이 모델의 라벨을 키로 바꾼다', () => {
  assert.equal(ageKeyFromClass('10대이하'), 'teens');
  assert.equal(ageKeyFromClass('40대이상'), 'forties-plus');
  assert.equal(ageKeyFromClass('알 수 없음'), null);
});

test('관상 조합은 리팩터링 전과 같은 타이틀·마무리 문구를 고른다', () => {
  const mid = faceFromBins({ eye: 'mid', nose: 'mid', mouth: 'mid', shape: 'mid' });
  assert.deepEqual(mid, { key: 'gentle', closingIndex: 2, rarityTier: 'common' });
  const mixed = faceFromBins({ eye: 'low', nose: 'high', mouth: 'low', shape: 'high' });
  assert.deepEqual(mixed, { key: 'cheerful', closingIndex: 3, rarityTier: 'rare' });
});

test('새 링크의 키와 이미 공유된 한국어 링크를 모두 읽는다', () => {
  for (const [quiz, raw, key] of [
    ['blood-type', 'AB형', 'ab'],
    ['blood-type', 'ab', 'ab'],
    ['age-estimate', '10대이하', 'teens'],
    ['age-estimate', '10대 이하', 'teens'],
    ['face-reading', '지적인 상', 'intellectual'],
  ]) {
    assert.equal(parseResultParam(quiz, raw), key, `${quiz} ${raw}`);
  }
});

test('모르는 결과 값은 버린다', () => {
  for (const [quiz, raw] of [
    ['blood-type', '아무말'],
    ['blood-type', 'teens'],
    ['nope', 'a'],
    ['blood-type', '__proto__'],
    ['blood-type', 'toString'],
    ['__proto__', 'a'],
    ['blood-type', ''],
    ['blood-type', null],
  ]) {
    assert.equal(parseResultParam(quiz as string, raw), null, `${quiz} ${raw}`);
  }
});

test('미리보기에 쓰는 결과 이름은 기존 표기를 유지한다', () => {
  assert.equal(resultDisplayLabel('age-estimate', '10대 이하', KO_LABELS), '10대 이하');
  assert.equal(resultDisplayLabel('age-estimate', 'teens', KO_LABELS), '10대이하');
  assert.equal(resultDisplayLabel('blood-type', '아무말', KO_LABELS), null);
});

test('관상 타이틀 8종에 모두 한국어 이름이 있다', () => {
  assert.deepEqual(Object.keys(KO_LABELS['face-reading']), [...FACE_KEYS]);
});

test('한국어 카드 내용은 리팩터링 전과 같다', () => {
  assert.deepEqual(presentResult(ko, 'blood-type', { key: 'o', accuracy: 93, statValues: [82, 65, 45], cardNumber: '0450', rarityTier: 'common' }), {
    label: 'O형',
    accuracy: 93,
    rarityText: '전체의 27%, 리더십 강한 타입으로 꼽혀요',
    stats: [
      { label: '리더십', value: 82 },
      { label: '사교성', value: 65 },
      { label: '추진력', value: 45 },
    ],
  });
  assert.deepEqual(presentResult(ko, 'age-estimate', { key: 'forties-plus', accuracy: 71, stats: [{ key: 'forties-plus', value: 71 }, { key: 'thirties', value: 29 }], cardNumber: '0450', rarityTier: 'uncommon' }), {
    label: '40대이상',
    accuracy: 71,
    rarityText: 'AI 확신도 71%',
    stats: [
      { label: '40대이상', value: 71 },
      { label: '30대', value: 29 },
    ],
  });
  const face = presentResult(ko, 'face-reading', { key: 'friendly', bins: { eye: 'low', nose: 'low', mouth: 'mid', shape: 'high' }, closingIndex: 0, cardNumber: '0450', rarityTier: 'rare' });
  assert.equal(face.title, '친근한 상');
  assert.equal(face.paragraphs?.length, 5);
  assert.match(face.paragraphs![0], /^또렷하고 집중력 있는 눈매/);
  assert.match(face.paragraphs![4], /^오늘 하루도/);
  assert.equal(face.label, undefined);
});
