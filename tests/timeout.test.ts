import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withTimeout } from '../lib/timeout.ts';

test('끝나지 않는 작업은 제한 시간에 TimeoutError로 실패한다', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const waiting = withTimeout(new Promise(() => {}), 1000);
  t.mock.timers.tick(1000);
  await assert.rejects(waiting, { name: 'TimeoutError' });
});

test('제때 끝난 작업의 값과 오류는 그대로 전달한다', async () => {
  assert.equal(await withTimeout(Promise.resolve('ok'), 60_000), 'ok');
  await assert.rejects(withTimeout(Promise.reject(new Error('boom')), 60_000), { message: 'boom' });
});
