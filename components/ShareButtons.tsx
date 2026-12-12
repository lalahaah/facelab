import React, { useState } from 'react';
import html2canvas from 'html2canvas-pro';
import { AccentColor } from '@/types/quiz';
import { getQuizBySlug } from '@/config/quizzes';
import { trackEvent } from '@/lib/analytics';

// 반드시 process.env.NEXT_PUBLIC_SITE_URL 직접 참조여야 빌드 시 인라인됨 (동적 접근 금지)
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://facelab.app').replace(/\/+$/, '');

// 공유 시 함께 나가는 링크 — 해당 퀴즈 페이지로 바로 랜딩 + 유입 출처 추적용 UTM
function buildShareUrl(quizSlug: string): string {
  const params = new URLSearchParams({
    utm_source: 'share',
    utm_medium: 'card',
    utm_campaign: 'result_share',
    utm_content: quizSlug,
  });
  return `${SITE_URL}/quiz/${quizSlug}?${params.toString()}`;
}

interface ShareButtonsProps {
  cardRef: React.RefObject<HTMLElement | null>;
  quizSlug: string;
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

export default function ShareButtons({ cardRef, quizSlug, cardNumber, accentColor, onReset }: ShareButtonsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const accentColorValue = ACCENT_COLOR_MAP[accentColor] || '#2D5BFF';
  const accentVar = `var(--color-${accentColor}, ${accentColorValue})`;

  const handleDownload = async () => {
    if (!cardRef.current || isExporting) return;
    trackEvent('save_click', { quiz_slug: quizSlug });
    try {
      setIsExporting(true);
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `facelab-${quizSlug}-${cardNumber}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to generate image', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!cardRef.current || isExporting) return;
    trackEvent('share_click', { quiz_slug: quizSlug });

    try {
      setIsExporting(true);
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
      });

      const fileName = `facelab-${quizSlug}-${cardNumber}.png`;

      // navigator.share 지원 여부 확인
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/png');
        });

        if (blob) {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            const quizTitle = getQuizBySlug(quizSlug)?.title ?? 'FaceLab';
            // 링크는 url 필드가 아니라 text에 포함: 파일 공유 시 안드로이드는 text+url을 이어붙여
            // 링크가 중복되고, iOS는 url을 버리는 대상 앱이 있어 text 하나로 통일
            await navigator.share({
              title: `FaceLab ${quizTitle} 결과`,
              text: `FaceLab ${quizTitle} 결과 — 나도 해보기 👉 ${buildShareUrl(quizSlug)}`,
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
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Failed to share image', err);
        // 공유 실패 시 다운로드로 폴백
        try {
          if (cardRef.current) {
            const canvas = await html2canvas(cardRef.current, {
              backgroundColor: null,
              scale: 2,
            });
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `facelab-${quizSlug}-${cardNumber}.png`;
            link.href = dataUrl;
            link.click();
            trackEvent('share_complete', { quiz_slug: quizSlug, method: 'download' });
          }
        } catch (downloadErr) {
          console.error('Failed fallback download after share error', downloadErr);
        }
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm mt-8">
      <button 
        onClick={onReset}
        disabled={isExporting}
        className="flex-1 py-3.5 rounded-full font-semibold border-2 border-line hover:border-ink transition-colors text-sm disabled:opacity-50"
      >
        다시 스캔하기
      </button>
      <button
        onClick={handleShare}
        disabled={isExporting}
        className="flex-1 py-3.5 rounded-full font-semibold text-white hover:opacity-90 transition-opacity text-sm text-center disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ backgroundColor: accentVar }}
      >
        {isExporting ? '처리 중...' : '결과 공유하기'}
      </button>
      <button
        onClick={handleDownload}
        disabled={isExporting}
        className="flex-1 py-3.5 rounded-full font-semibold border-2 text-sm transition-colors disabled:opacity-50 hover:opacity-80"
        style={{ borderColor: accentVar, color: accentVar }}
      >
        이미지 저장
      </button>
    </div>
  );
}
