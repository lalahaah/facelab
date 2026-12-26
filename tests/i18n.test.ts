import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_LOCALES, fmt, isLocale, localePath } from '../lib/i18n.ts';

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

test('이 단계에서 공개된 언어는 한국어뿐이다', () => {
  assert.deepEqual(ACTIVE_LOCALES, ['ko']);
});

test('{name} 자리를 값으로 채운다', () => {
  assert.equal(fmt('일치율 {n}%', { n: 80 }), '일치율 80%');
  assert.equal(fmt('{a} — {a}', { a: 'x' }), 'x — x');
  assert.equal(fmt('{missing}', {}), '{missing}');
});
