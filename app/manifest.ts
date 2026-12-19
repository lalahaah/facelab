import type { MetadataRoute } from 'next';

// PWA 매니페스트 — "홈 화면에 추가"로 앱처럼 실행(스토어 심사/앱 개발 없이).
// 디자인 토큰: paper #F5F6F2(배경), ink #12141A. 광고(AdSense)·SEO는 웹 그대로 유지된다.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상',
    short_name: 'FaceLab',
    description: 'AI가 브라우저에서 바로 분석해요. 사진은 저장되지 않습니다.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    lang: 'ko',
    background_color: '#F5F6F2',
    theme_color: '#F5F6F2',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
