import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ko } from '../messages/ko.ts';
import { en } from '../messages/en.ts';

/** 사전의 모든 문자열을 [경로, 값]으로 펼친다 */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
}
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

for (const [name, dict] of [['en', en]] as const) {
  const base = new Map(strings(ko));
  const own = strings(dict);

  test(`${name}: 한글이 남아 있지 않다`, () => {
    assert.deepEqual(own.filter(([, v]) => /[ㄱ-ㅎ가-힣]/.test(v)), []);
  });

  test(`${name}: 한국어 사전과 항목·치환 자리가 같다`, () => {
    // 짧은 소개(intro)는 한국어에만 없다
    const keys = (list: Iterable<string>) => [...list].filter((k) => !k.includes('.intro.')).sort();
    assert.deepEqual(keys(own.map(([k]) => k)), keys(base.keys()));
    for (const [key, value] of own) {
      if (base.has(key)) assert.equal(placeholders(value), placeholders(base.get(key)!), key);
    }
  });

  test(`${name}: 모든 퀴즈에 3~5문장 소개와 고지가 있다`, () => {
    for (const quiz of Object.values(dict.quizzes)) {
      const sentences = quiz.intro.join(' ').split(/(?<=[.!?])\s+/).filter(Boolean);
      assert.ok(sentences.length >= 3 && sentences.length <= 5, `${quiz.title}: ${sentences.length}`);
      assert.ok(quiz.disclaimer.length > 0);
    }
  });
}

test('영어 공유 이미지에 찍히는 글자는 내장 폰트 범위(ASCII·Latin-1) 안이다', () => {
  const drawn = [
    ...en.og.brandLines,
    ...Object.values(en.quizzes).flatMap((q) => [q.title, q.description]),
    ...Object.values(en.results.labels).flatMap((labels) => Object.values(labels)),
  ];
  assert.deepEqual(drawn.filter((v) => /[^\u0020-\u00ff]/.test(v)), []);
});

test('영어 혈액형 설명에는 비율을 쓰지 않는다', () => {
  for (const blood of Object.values(en.results.blood)) assert.doesNotMatch(blood.rarity, /\d\s*%/);
});
