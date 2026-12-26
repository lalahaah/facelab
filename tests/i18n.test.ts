import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_LOCALES, fmt, isLocale, languageAlternates, localePath, SHARE_CHANNEL_IDS, switchPath } from '../lib/i18n.ts';

test('한국어는 접두어 없이, 다른 언어는 접두어를 붙인다', () => {
  assert.equal(localePath('ko', '/quiz/blood-type'), '/quiz/blood-type');
  assert.equal(localePath('ko', '/'), '/');
  assert.equal(localePath('en', '/'), '/en');
  assert.equal(localePath('ja', '/about'), '/ja/about');
});

test('지원하지 않는 언어는 걸러낸다', () => {
  assert.equal(isLocale('ko'), true);
  assert.equal(isLocale('fr'), false);
  assert.equal(isLocale('__proto__'), false);
});

test('세 언어가 공개돼 있다', () => {
  assert.deepEqual(ACTIVE_LOCALES, ['ko', 'en', 'ja']);
});

test('언어를 바꾸면 같은 페이지로, 결과 해설 페이지는 한국어가 아니면 퀴즈 페이지로 간다', () => {
  assert.equal(switchPath('/', 'en'), '/en');
  assert.equal(switchPath('/about', 'ko'), '/about');
  assert.equal(switchPath('/quiz/blood-type/a', 'en'), '/en/quiz/blood-type');
  assert.equal(switchPath('/quiz/blood-type/a', 'ko'), '/quiz/blood-type/a');
});

test('hreflang은 공개 언어와 x-default(한국어)를 가리킨다', () => {
  assert.deepEqual(languageAlternates('https://x', '/'), { ko: 'https://x', en: 'https://x/en', ja: 'https://x/ja', 'x-default': 'https://x' });
  assert.deepEqual(languageAlternates('https://x', '/about'), {
    ko: 'https://x/about',
    en: 'https://x/en/about',
    ja: 'https://x/ja/about',
    'x-default': 'https://x/about',
  });
});

test('카카오톡 공유는 한국어에만 있다', () => {
  assert.deepEqual(SHARE_CHANNEL_IDS.ko, ['x', 'facebook', 'threads', 'copy', 'kakao']);
  assert.deepEqual(SHARE_CHANNEL_IDS.en, ['x', 'facebook', 'threads', 'copy']);
  assert.deepEqual(SHARE_CHANNEL_IDS.ja, ['line', 'x', 'copy']);
});

test('{name} 자리를 값으로 채운다', () => {
  assert.equal(fmt('일치율 {n}%', { n: 80 }), '일치율 80%');
  assert.equal(fmt('{a} — {a}', { a: 'x' }), 'x — x');
  assert.equal(fmt('{missing}', {}), '{missing}');
});
