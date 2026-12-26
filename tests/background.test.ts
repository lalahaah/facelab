import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inBackground } from '../lib/background.ts';

const silence = (t: { mock: { method: typeof import('node:test').mock.method } }) =>
  t.mock.method(console, 'error', () => {});

test('끝나지 않는 작업을 기다리지 않는다', () => {
  assert.equal(inBackground('x', () => new Promise(() => {})), undefined);
});

test('실패한 작업은 로그만 남긴다', async (t) => {
  const log = silence(t);
  inBackground('저장 실패', () => Promise.reject(new Error('blocked')));
  inBackground('저장 실패', () => {
    throw new Error('sync');
  });
  await new Promise((resolve) => setImmediate(resolve));
  // Node 자체 경고도 console.error를 거칠 수 있어 이 테스트의 메시지만 센다
  const calls = log.mock.calls.map((c) => c.arguments);
  assert.equal(calls.filter((a) => a[0] === '저장 실패').length, 2);
});
