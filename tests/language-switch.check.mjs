// 언어 버튼을 눌러 이동했을 때 404가 아닌지 확인. 로컬에서는 재현되지 않는 배포 환경 문제가 있어 배포 주소로 돌린다:
//   BASE=https://<preview> [SHARE=<보호된 미리보기의 공유 링크>] node tests/language-switch.check.mjs
// 운영 DB·GA에 테스트 데이터가 가지 않도록 해당 요청은 차단한다.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:3000';
const SHARE = process.env.SHARE;
const TITLES = { ko: '데이터로 읽어드립니다', en: 'read as data', ja: 'データ' };
const NAMES = { ko: '한국어', en: 'English', ja: '日本語' };

const browser = await chromium.launch(SHARE ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
const failures = [];
for (const [from, to] of [['/', 'en'], ['/en', 'ko'], ['/ja', 'ko'], ['/en', 'ja']]) {
  const context = await browser.newContext({ ignoreHTTPSErrors: Boolean(SHARE) });
  await context.route(/google-analytics|googletagmanager|googlesyndication|firestore\.googleapis|doubleclick/, (r) => r.abort());
  const page = await context.newPage();
  if (SHARE) await page.goto(SHARE);
  await page.goto(BASE + from, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: NAMES[to], exact: true }).click();
  await page.waitForTimeout(3000);
  const heading = (await page.locator('h1').first().innerText()).replace(/\n/g, ' ');
  const ok = heading.includes(TITLES[to]);
  console.log(ok ? 'ok  ' : 'FAIL', `${from} -> ${to}: ${heading}`);
  if (!ok) failures.push(`${from} -> ${to}`);
  await context.close();
}
await browser.close();
assert.deepEqual(failures, []);
console.log('language-switch OK');
