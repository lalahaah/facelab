import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { ACTIVE_LOCALES, isLocale, localePath } from "@/lib/i18n";
import { getMessages } from "@/messages";
import "../globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app';

export function generateStaticParams() {
  return ACTIVE_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMessages(lang);
  const title = m.meta.siteTitle;
  const description = m.meta.siteDescription;
  const ogImage = lang === 'ko' ? '/api/og' : `/api/og?lang=${lang}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: lang === 'ko' ? siteUrl : `${siteUrl}${localePath(lang, '/')}`,
      siteName: 'FaceLab',
      type: 'website',
      locale: m.meta.ogLocale,
      // 링크 미리보기 이미지 (metadataBase 기준 절대 URL로 변환됨)
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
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
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!isLocale(lang) || !ACTIVE_LOCALES.includes(lang)) notFound();

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {lang === 'ja' && (
          <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;500;600;700&display=swap" rel="stylesheet" />
        )}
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
