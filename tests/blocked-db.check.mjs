// DB 저장이 막혀도 결과 화면이 나오는지 확인. 서버 실행 후:
//   FACE=<얼굴 사진 경로> node tests/blocked-db.check.mjs   (playwright 필요)
// 운영 DB·GA에 테스트 데이터가 가지 않도록 해당 요청은 모두 차단한다.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:3000';
assert.ok(process.env.FACE, 'FACE=<얼굴 사진 경로> 가 필요합니다');

const browser = await chromium.launch();
const failures = [];
for (const slug of ['blood-type', 'age-estimate', 'face-reading']) {
  const context = await browser.newContext();
  await context.route(/google-analytics|googletagmanager|googlesyndication|firestore\.googleapis|doubleclick/, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(`${BASE}/quiz/${slug}`);
  await page.waitForTimeout(800);
  await page.locator('input[type=file]').setInputFiles(process.env.FACE);
  try {
    await page.getByRole('button', { name: '이미지 저장' }).waitFor({ timeout: 30000 });
  } catch {
    failures.push(`${slug}: 결과 화면이 나오지 않음`);
  }
  await context.close();
}
await browser.close();
assert.deepEqual(failures, []);
console.log('blocked-db OK');
