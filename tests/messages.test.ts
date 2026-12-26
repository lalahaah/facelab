import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ko } from '../messages/ko.ts';
import { en } from '../messages/en.ts';
import { ja } from '../messages/ja.ts';
import { readFileSync } from 'node:fs';

/** 사전의 모든 문자열을 [경로, 값]으로 펼친다 */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
}
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

for (const [name, dict] of [['en', en], ['ja', ja]] as const) {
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
      const sentences = quiz.intro.join(' ').split(/(?<=[.!?])\s+|(?<=[。！？])/).filter(Boolean);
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

/** TTF의 cmap(format 4·12)에서 폰트가 가진 코드 포인트를 읽는다 */
function fontCodePoints(file: string): Set<number> {
  const b = readFileSync(new URL(`../assets/fonts/${file}`, import.meta.url));
  const tables = Array.from({ length: b.readUInt16BE(4) }, (_, i) => 12 + i * 16);
  const cmap = b.readUInt32BE(tables.find((o) => b.toString('latin1', o, o + 4) === 'cmap')! + 8);
  const found = new Set<number>();
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) {
    const t = cmap + b.readUInt32BE(cmap + 4 + i * 8 + 4);
    const format = b.readUInt16BE(t);
    if (format === 12) {
      for (let g = 0; g < b.readUInt32BE(t + 12); g++) {
        const at = t + 16 + g * 12;
        for (let c = b.readUInt32BE(at); c <= b.readUInt32BE(at + 4); c++) found.add(c);
      }
    }
    if (format === 4) {
      const segs = b.readUInt16BE(t + 6) / 2;
      for (let s = 0; s < segs; s++) {
        const end = b.readUInt16BE(t + 14 + s * 2);
        const start = b.readUInt16BE(t + 16 + segs * 2 + s * 2);
        for (let c = start; c <= end && c < 0xffff; c++) found.add(c);
      }
    }
  }
  return found;
}

test('일본어 공유 이미지에 찍히는 글자가 내장 폰트에 모두 있다', () => {
  const drawn = [
    ...ja.og.brandLines,
    ...Object.values(ja.quizzes).flatMap((q) => [q.title, q.description]),
    ...Object.values(ja.results.labels).flatMap((labels) => Object.values(labels)),
  ].join('');
  for (const file of ['IBMPlexSansJP-Medium.subset.ttf', 'IBMPlexSansJP-Bold.subset.ttf']) {
    const has = fontCodePoints(file);
    assert.deepEqual([...new Set(drawn)].filter((c) => !has.has(c.codePointAt(0)!)), [], file);
  }
});

test('일본어 혈액형 설명은 일본에서 흔히 인용되는 비율을 쓴다', () => {
  const ratios = Object.fromEntries(Object.entries(ja.results.blood).map(([k, v]) => [k, v.rarity.match(/\d+/)?.[0]]));
  assert.deepEqual(ratios, { a: '40', b: '20', o: '30', ab: '10' });
});
