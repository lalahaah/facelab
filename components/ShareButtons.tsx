import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas-pro';
import { AccentColor } from '@/types/quiz';
import { fmt, localePath, SHARE_CHANNEL_IDS, type Locale } from '@/lib/i18n';
import type { Messages } from '@/messages';
import { trackEvent } from '@/lib/analytics';
import { withTimeout } from '@/lib/timeout';
import { isKakaoEnabled, loadKakao, sendKakaoFeed } from '@/lib/kakao';

// 반드시 process.env.NEXT_PUBLIC_SITE_URL 직접 참조여야 빌드 시 인라인됨 (동적 접근 금지)
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://thefacelab.app').replace(/\/+$/, '');

// 공유 시 함께 나가는 링크 — 해당 퀴즈 페이지로 바로 랜딩 + 유입 출처 추적용 UTM
// result는 링크 미리보기(OG 이미지/제목)에 결과 이름을 띄우기 위한 값 (사진 등 개인정보는 담지 않음)
function buildShareUrl(locale: Locale, quizSlug: string, resultKey?: string): string {
  const params = new URLSearchParams({
    utm_source: 'share',
    utm_medium: 'card',
    utm_campaign: 'result_share',
    utm_content: quizSlug,
  });
  if (resultKey) params.set('result', resultKey);
  return `${SITE_URL}${localePath(locale, `/quiz/${quizSlug}`)}?${params.toString()}`;
}

// PC(마우스 환경)에서는 기기 공유창 대신 SNS 공유 메뉴를 보여준다
function isDesktopPointer(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
}

type ShareChannelId = 'line' | 'x' | 'facebook' | 'threads';

const SHARE_CHANNELS: { id: ShareChannelId; buildUrl: (text: string, url: string) => string }[] = [
  {
    // https://developers.line.biz/en/docs/line-social-plugins/install-guide/using-line-share-buttons/
    id: 'line',
    buildUrl: (text, url) => `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  },
  {
    id: 'x',
    buildUrl: (text, url) => `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: 'facebook',
    buildUrl: (_text, url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    id: 'threads',
    buildUrl: (text, url) => `https://www.threads.com/intent/post?text=${encodeURIComponent(`${text}\n${url}`)}`,
  },
];

// html2canvas-pro는 웹폰트를 시간 제한 없이 기다려서, 폰트 서버가 멈추면 버튼이 영영 잠긴다
const CAPTURE_TIMEOUT_MS = 20_000;

async function captureCard(card: HTMLElement): Promise<HTMLCanvasElement> {
  const capture = async () => {
    await document.fonts.ready;
    return html2canvas(card, { backgroundColor: null, scale: 2 });
  };
  return withTimeout(capture(), CAPTURE_TIMEOUT_MS);
}

interface ShareButtonsProps {
  cardRef: React.RefObject<HTMLElement | null>;
  quizSlug: string;
  quizTitle: string;
  locale: Locale;
  m: Messages;
  resultKey?: string;
  resultLabel?: string;
  cardNumber: string;
  accentColor: AccentColor;
  onReset: () => void;
}

const ACCENT_COLOR_MAP: Record<AccentColor, string> = {
  blood: '#E63950',
  amber: '#F2A93C',
  jade: '#1FA37D',
  scan: '#2D5BFF',
};

export default function ShareButtons({ cardRef, quizSlug, quizTitle, locale, m, resultKey, resultLabel, cardNumber, accentColor, onReset }: ShareButtonsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [kakaoReady, setKakaoReady] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const channelIds = SHARE_CHANNEL_IDS[locale];
  const kakaoEnabled = channelIds.includes('kakao') && isKakaoEnabled();
  const shareUrl = buildShareUrl(locale, quizSlug, resultKey);
  const headline = resultLabel
    ? fmt(m.share.headlineWithResult, { quiz: quizTitle, result: resultLabel })
    : fmt(m.share.headline, { quiz: quizTitle });
  const shareText = fmt(m.share.text, { headline });

  // 메뉴 바깥 클릭 / Esc 로 닫기
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  // 카카오톡 SDK 미리 로드 (클릭 시점에 동기 호출해야 PC 팝업이 차단되지 않음). 키가 없으면 아무것도 안 함
  useEffect(() => {
    if (!kakaoEnabled) return;
    let cancelled = false;
    loadKakao()
      .then(() => {
        if (!cancelled) setKakaoReady(true);
      })
      .catch((err) => console.error('Failed to load Kakao SDK', err));
    return () => {
      cancelled = true;
    };
  }, [kakaoEnabled]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2500);
  };

  const handleChannelShare = (channel: (typeof SHARE_CHANNELS)[number]) => {
    trackEvent('share_complete', { quiz_slug: quizSlug, method: channel.id });
    window.open(channel.buildUrl(shareText, shareUrl), '_blank', 'noopener,noreferrer');
    setMenuOpen(false);
  };

  // 카카오톡 공유: 링크 미리보기 카드(결과 OG 이미지) + "나도 해보기" 버튼
  const handleKakaoShare = () => {
    trackEvent('share_click', { quiz_slug: quizSlug });
    try {
      // 카카오 피드는 이미지를 정사각형으로 보여주므로 1:1 전용 이미지(shape=square, 800x800)를 사용
      const imageParams = new URLSearchParams({ quiz: quizSlug, shape: 'square' });
      if (resultKey) imageParams.set('result', resultKey);
      const sent = sendKakaoFeed({
        title: headline,
        description: m.share.kakaoDescription,
        imageUrl: `${SITE_URL}/api/og?${imageParams.toString()}`,
        imageWidth: 800,
        imageHeight: 800,
        url: shareUrl,
        buttonTitle: m.share.kakaoButton,
      });
      if (!sent) {
        showNotice(m.share.kakaoNotReady);
        return;
      }
      // 카카오 공유창이 열린 시점 기준 (PC 메뉴 선택과 동일한 의미)
      trackEvent('share_complete', { quiz_slug: quizSlug, method: 'kakao' });
    } catch (err) {
      console.error('Failed to share via Kakao', err);
      showNotice(m.share.kakaoFailed);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      trackEvent('share_complete', { quiz_slug: quizSlug, method: 'copy' });
      showNotice(m.share.copied);
    } catch (err) {
      console.error('Failed to copy link', err);
      showNotice(m.share.copyFailed);
    }
    setMenuOpen(false);
  };

  // 공유 버튼: PC는 SNS 메뉴 토글, 모바일은 기기 공유창(이미지 포함)
  const handleShareButton = () => {
    if (isExporting) return;
    if (isDesktopPointer()) {
      if (!menuOpen) trackEvent('share_click', { quiz_slug: quizSlug });
      setMenuOpen((open) => !open);
      return;
    }
    trackEvent('share_click', { quiz_slug: quizSlug });
    handleShare();
  };
  const accentColorValue = ACCENT_COLOR_MAP[accentColor] || '#2D5BFF';
  const accentVar = `var(--color-${accentColor}, ${accentColorValue})`;

  const handleDownload = async () => {
    if (!cardRef.current || isExporting) return;
    trackEvent('save_click', { quiz_slug: quizSlug });
    try {
      setIsExporting(true);
      const canvas = await captureCard(cardRef.current);
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `facelab-${quizSlug}-${cardNumber}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to generate image', err);
      showNotice(m.share.imageFailed);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!cardRef.current || isExporting) return;

    try {
      setIsExporting(true);
      const canvas = await captureCard(cardRef.current);

      const fileName = `facelab-${quizSlug}-${cardNumber}.png`;

      // navigator.share 지원 여부 확인
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/png');
        });

        if (blob) {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            // 링크는 url 필드가 아니라 text에 포함: 파일 공유 시 안드로이드는 text+url을 이어붙여
            // 링크가 중복되고, iOS는 url을 버리는 대상 앱이 있어 text 하나로 통일
            await navigator.share({
              title: `${headline}`,
              text: `${shareText} ${shareUrl}`,
              files: [file],
            });
            // 시트에서 취소하면 AbortError로 catch로 가므로 여기 도달 = 실제 공유 완료
            trackEvent('share_complete', { quiz_slug: quizSlug, method: 'native' });
            return;
          }
        }
      }

      // navigator.share 미지원 또는 파일 공유 미지원 시 다운로드로 폴백
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      trackEvent('share_complete', { quiz_slug: quizSlug, method: 'download' });
    } catch (err: unknown) {
      // 공유 시트 취소는 DOMException(AbortError) — instanceof 대신 name만 확인해 기존 동작 유지
      const errorName = (err as { name?: string } | null)?.name;
      if (errorName === 'TimeoutError') {
        // 캡처가 멈춘 상태라 다시 캡처해도 같다 — 바로 알린다
        console.error('Failed to share image', err);
        showNotice(m.share.imageFailed);
      } else if (errorName !== 'AbortError') {
        console.error('Failed to share image', err);
        // 공유 실패 시 다운로드로 폴백
        try {
          if (cardRef.current) {
            const canvas = await captureCard(cardRef.current);
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `facelab-${quizSlug}-${cardNumber}.png`;
            link.href = dataUrl;
            link.click();
            trackEvent('share_complete', { quiz_slug: quizSlug, method: 'download' });
          }
        } catch (downloadErr) {
          console.error('Failed fallback download after share error', downloadErr);
          showNotice(m.share.imageFailed);
        }
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative flex flex-col sm:flex-row sm:flex-wrap gap-4 w-full max-w-sm mt-8">
      <button 
        onClick={onReset}
        disabled={isExporting}
        className="flex-1 py-3.5 rounded-full font-semibold border-2 border-line hover:border-ink transition-colors text-sm disabled:opacity-50"
      >
        {m.share.rescan}
      </button>
      <div className="relative flex-1 flex" ref={menuRef}>
        <button
          onClick={handleShareButton}
          disabled={isExporting}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="flex-1 py-3.5 rounded-full font-semibold text-white hover:opacity-90 transition-opacity text-sm text-center disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ backgroundColor: accentVar }}
        >
          {isExporting ? m.share.processing : m.share.share}
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 rounded-2xl border border-line bg-white shadow-xl p-1.5 z-20"
          >
            {SHARE_CHANNELS.filter((channel) => channelIds.includes(channel.id)).map((channel) => (
              <button
                key={channel.id}
                role="menuitem"
                onClick={() => handleChannelShare(channel)}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-paper transition-colors"
              >
                {m.share[channel.id]}
              </button>
            ))}
            <button
              role="menuitem"
              onClick={handleCopyLink}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-paper transition-colors"
            >
              {m.share.copy}
            </button>
          </div>
        )}
      </div>
      <button
        onClick={handleDownload}
        disabled={isExporting}
        className="flex-1 py-3.5 rounded-full font-semibold border-2 text-sm transition-colors disabled:opacity-50 hover:opacity-80"
        style={{ borderColor: accentVar, color: accentVar }}
      >
        {m.share.save}
      </button>
      {kakaoEnabled && kakaoReady && (
        <button
          onClick={handleKakaoShare}
          disabled={isExporting}
          className="w-full sm:basis-full py-3.5 rounded-full font-semibold text-sm text-black/85 hover:opacity-90 transition-opacity disabled:opacity-50"
          style={{ backgroundColor: '#FEE500' }}
        >
          {m.share.kakao}
        </button>
      )}
      {notice && (
        <p role="status" className="absolute -bottom-8 left-0 right-0 text-center text-xs font-medium text-inkfade">
          {notice}
        </p>
      )}
    </div>
  );
}
