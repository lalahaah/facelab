import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';

// 모바일 브라우저 주소창/상태바 색 (paper). 홈 화면 추가 시에도 동일.
export const viewport: Viewport = {
  themeColor: '#F5F6F2',
};

export const metadata: Metadata = {
  title: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상',
  description: 'AI가 브라우저에서 바로 분석해요. 사진은 저장되지 않습니다. 혈액형, 나이, 관상을 무료로 확인해보세요.',
  openGraph: {
    title: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상',
    description: 'AI가 브라우저에서 바로 분석해요. 사진은 저장되지 않습니다. 혈액형, 나이, 관상을 무료로 확인해보세요.',
    url: siteUrl,
    siteName: 'FaceLab',
    type: 'website',
    locale: 'ko_KR',
    // 링크 미리보기 이미지 (metadataBase 기준 절대 URL로 변환됨)
    images: [{ url: '/api/og', width: 1200, height: 630, alt: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상',
    description: 'AI가 브라우저에서 바로 분석해요. 사진은 저장되지 않습니다. 혈액형, 나이, 관상을 무료로 확인해보세요.',
    images: ['/api/og'],
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app'),
  verification: {
    google: [
      'CPysx2ERXBLCxjoV6pZGsa7x2mGZsYrYnFiBQep4Buc', // 기존 속성(vercel.app 주소)
      'QPUsnLGvIyKjcrke5sWYw-dIUhrj4FPndR7yuV218u0', // thefacelab.app
    ],
    other: {
      'naver-site-verification': [
        '485cb99c6a483f92972cc771fcb487b2bee756cc', // facelab-eosin.vercel.app (구 주소)
        '18a429c31c8e477e8cda6a6721f34d6ef09f104c', // thefacelab.vercel.app
        '39e28a23630861dffbe820b8ca6b6bdfa64f8573', // thefacelab.app
      ],
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="bg-paper font-body text-ink antialiased">
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
        {children}
      </body>
    </html>
  );
}
