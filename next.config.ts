import type { NextConfig } from "next";

// 한국어는 주소에 언어 접두어가 없다. 내부적으로는 app/[lang]의 ko 페이지를 보여준다.
const KO_PATHS = ['/about', '/privacy', '/terms', '/quiz/:path*'];

const nextConfig: NextConfig = {
  async redirects() {
    // /ko 로 직접 들어오면 접두어 없는 정식 주소로 보낸다 (중복 색인 방지)
    return [
      { source: '/ko', destination: '/', permanent: true },
      { source: '/ko/:path*', destination: '/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // '/'는 동적 경로보다 먼저 연결해야 한다. Vercel은 화면 이동 때의 '/' 데이터 요청을 /index.rsc로 바꾸는데,
      // afterFiles에 두면 app/[lang]이 이를 언어 코드로 받아 404가 난다 (로컬 next start에서는 재현되지 않음)
      beforeFiles: [{ source: '/', destination: '/ko' }],
      afterFiles: KO_PATHS.map((source) => ({ source, destination: `/ko${source}` })),
      fallback: [],
    };
  },
};

export default nextConfig;
