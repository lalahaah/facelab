// 실행 중인 서버의 라우팅 확인: pnpm build && pnpm start 후 `node tests/routes.check.mjs`
import assert from 'node:assert/strict';

const BASE = process.env.BASE || 'http://localhost:3000';
const get = (path) => fetch(BASE + path, { redirect: 'manual' });

const expected = {
  200: [
    '/', '/about', '/privacy', '/terms',
    '/quiz/blood-type', '/quiz/age-estimate', '/quiz/face-reading', '/quiz/blood-type/a',
    '/sitemap.xml', '/ads.txt', '/robots.txt', '/api/og',
    '/en', '/en/about', '/en/privacy', '/en/terms',
    '/en/quiz/blood-type', '/en/quiz/age-estimate', '/en/quiz/face-reading', '/api/og?lang=en',
    '/ja', '/ja/about', '/ja/privacy', '/ja/terms',
    '/ja/quiz/blood-type', '/ja/quiz/age-estimate', '/ja/quiz/face-reading', '/api/og?lang=ja',
    '/api/og?quiz=face-reading&result=intellectual&lang=ja',
  ],
  404: ['/fr', '/ja/quiz/blood-type/a', '/quiz/nope', '/quiz/blood-type/nope', '/en/quiz/blood-type/a', '/en/quiz/nope', '/a/b/c'],
};

const failures = [];
for (const [status, paths] of Object.entries(expected)) {
  for (const path of paths) {
    const res = await get(path);
    if (res.status !== Number(status)) failures.push(`${path}: ${res.status} (기대 ${status})`);
  }
}

for (const [from, to] of [['/ko', '/'], ['/ko/about', '/about'], ['/ko/quiz/blood-type', '/quiz/blood-type']]) {
  const res = await get(from);
  const location = res.headers.get('location');
  if (res.status !== 308 || new URL(location ?? '', BASE).pathname !== to) {
    failures.push(`${from}: ${res.status} ${location} (기대 308 ${to})`);
  }
}

// 결과 이미지: 새 키, 예전 한국어 링크, 모르는 값 모두 이미지가 나와야 한다
for (const result of ['ab', 'AB형', '아무말', 'teens']) {
  const res = await get(`/api/og?quiz=blood-type&result=${encodeURIComponent(result)}`);
  if (res.status !== 200 || res.headers.get('content-type') !== 'image/png') failures.push(`og ${result}: ${res.status}`);
}

const html = await (await get('/quiz/blood-type')).text();
if (!html.includes('<html lang="ko"')) failures.push('/quiz/blood-type: <html lang="ko"> 없음');
// 도메인은 빌드 환경의 NEXT_PUBLIC_SITE_URL을 따르므로 경로만 확인한다
if (!/<link rel="canonical" href="https?:\/\/[^/"]+\/quiz\/blood-type"/.test(html)) failures.push('/quiz/blood-type: canonical 불일치');

const ja = await (await get('/ja/quiz/blood-type')).text();
for (const needle of ['<html lang="ja"', 'IBM+Plex+Sans+JP']) {
  if (!ja.includes(needle)) failures.push(`/ja/quiz/blood-type: "${needle}" 없음`);
}

const en = await (await get('/en/quiz/blood-type')).text();
for (const needle of ['<html lang="en"', 'hrefLang="x-default"', 'hrefLang="ko"']) {
  if (!en.includes(needle)) failures.push(`/en/quiz/blood-type: "${needle}" 없음`);
}

assert.deepEqual(failures, []);
console.log('routes OK');
