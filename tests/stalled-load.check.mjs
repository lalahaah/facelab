// 외부 파일이 실패하거나 응답이 없어도 스캔·저장이 끝나는지 확인. 서버 실행 후:
//   FACE=<얼굴 사진 경로> node tests/stalled-load.check.mjs   (playwright 필요)
// 운영 DB·GA에 테스트 데이터가 가지 않도록 해당 요청은 모두 차단한다.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:3000';
assert.ok(process.env.FACE, 'FACE=<얼굴 사진 경로> 가 필요합니다');

const MODEL_HOSTS = /tfhub\.dev|kaggle\.com|storage\.googleapis\.com/;
const fail = (route) => route.abort();
const stall = () => {}; // 응답하지 않음

const browser = await chromium.launch();

async function scan(slug, pattern, handler) {
  const context = await browser.newContext({ acceptDownloads: true });
  await context.route(/google-analytics|googletagmanager|googlesyndication|firestore\.googleapis|doubleclick/, fail);
  await context.route(pattern, handler);
  const page = await context.newPage();
  await page.goto(`${BASE}/quiz/${slug}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.locator('input[type=file]').setInputFiles(process.env.FACE);
  return page;
}

const failures = [];
async function check(name, run) {
  try {
    await run();
    console.log('ok  ', name);
  } catch (error) {
    failures.push(name);
    console.log('FAIL', name, String(error.message).split('\n')[0]);
  }
}

const errorTitle = (page) => page.getByRole('heading', { name: '분석하지 못했어요' });

await Promise.all([
  ...[
    ['age-estimate', '나이 모델 로드 실패', /\/models\/age-estimate\//, fail],
    ['age-estimate', '얼굴 탐지 모델 응답 없음', MODEL_HOSTS, stall],
    ['face-reading', '관상 모델 로드 실패', MODEL_HOSTS, fail],
    ['face-reading', '관상 모델 응답 없음', MODEL_HOSTS, stall],
  ].map(([slug, name, pattern, handler]) =>
    check(name, async () => {
      const page = await scan(slug, pattern, handler);
      await errorTitle(page).waitFor({ timeout: 70000 });
    }),
  ),
  check('폰트 응답 없음: 저장이 안내 후 다시 눌리는 상태가 된다', async () => {
    const page = await scan('blood-type', /fonts\.gstatic\.com/, stall);
    const save = page.getByRole('button', { name: '이미지 저장' });
    await save.click({ timeout: 60000 });
    await page.getByRole('status').filter({ hasText: '이미지를 만들지 못했어요' }).waitFor({ timeout: 40000 });
    assert.ok(await save.isEnabled());
  }),
]);

await browser.close();
assert.deepEqual(failures, []);
console.log('stalled-load OK');
