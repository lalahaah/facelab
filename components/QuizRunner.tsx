'use client';

import React, { useEffect, useRef, useState } from 'react';
import { QuizConfig } from '@/config/quizzes';
import { AccentColor } from '@/types/quiz';
import ViewfinderFrame from './ViewfinderFrame';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { inBackground } from '@/lib/background';
import { withTimeout } from '@/lib/timeout';
import { KO_LABELS } from '@/lib/results/keys';
import { presentResult, type Prediction } from '@/lib/results/present';
import { trackEvent } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n';
import type { Messages } from '@/messages';
import ScanSequence from './ScanSequence';
import ResultReveal from './ResultReveal';
import SpecimenCard from './SpecimenCard';
import ShareButtons from './ShareButtons';
import OtherScans from './OtherScans';
import CameraCapture from './CameraCapture';

const ACCENT_COLOR_MAP: Record<AccentColor, string> = {
  blood: '#E63950',
  amber: '#F2A93C',
  jade: '#1FA37D',
  scan: '#2D5BFF',
};

interface QuizRunnerProps {
  quiz: QuizConfig;
  locale: Locale;
  m: Messages;
}

type QuizStep = 'upload' | 'scanning' | 'result' | 'error';

// 모델 파일을 받는 시간을 포함한 분석 제한 시간. 느린 회선을 감안해 넉넉히 둔다
const ANALYSIS_TIMEOUT_MS = 45_000;

export default function QuizRunner({ quiz, locale, m }: QuizRunnerProps) {
  const text = m.quizzes[quiz.slug];
  const [step, setStep] = useState<QuizStep>('upload');
  const [result, setResult] = useState<Prediction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const accentColorHex = ACCENT_COLOR_MAP[quiz.accentColor] || '#2D5BFF';

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // 나이 측정: 페이지가 한가해지면 모델/얼굴 탐지기를 미리 받아 둔다(사진 고르는 동안 로딩이 끝나 있게).
  // 데이터 절약 모드나 느린 회선에서는 건너뛰고, 그 경우엔 사진 선택 시점(스캔 연출 중)에 로드한다.
  useEffect(() => {
    if (quiz.slug !== 'age-estimate') return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || (conn?.effectiveType && /^(slow-2g|2g|3g)$/.test(conn.effectiveType))) return;
    const start = () => import('@/lib/predictors/ageEstimate').then((m) => m.preloadAgeModels()).catch(() => {});
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(start, 1500);
    return () => window.clearTimeout(timer);
  }, [quiz.slug]);

  // GA4: 결과 카드가 노출될 때 1회 (혈액형/나이는 label, 관상은 title이 결과 이름)
  useEffect(() => {
    if (step !== 'result' || !result) return;
    // GA4·DB에는 화면 언어와 상관없이 한국어 이름을 남긴다 (기존 리포트와 연속)
    trackEvent('result_view', {
      quiz_slug: quiz.slug,
      result_label: KO_LABELS[quiz.slug][result.key],
      rarity_tier: result.rarityTier,
    });
  }, [step, result, quiz.slug]);

  // 결과 통계 저장은 화면을 기다리게 하지 않는다 (lib/background.ts 참고)
  const logResult = (resultLabel: string) =>
    inBackground('Failed to log quiz result to Firestore', () =>
      addDoc(collection(db, 'quiz_results'), { quizSlug: quiz.slug, resultLabel, createdAt: serverTimestamp() }),
    );

  // 분석 실패 → 안내 화면. 얼굴 미검출과 그 밖의 실패(모델 로드 실패·응답 없음)를 구분한다
  const showScanError = (error: unknown, faceNotFoundMessage: string) => {
    console.error('Failed to analyze photo', error);
    trackEvent('scan_error', { quiz_slug: quiz.slug });
    setIsScanning(false);
    const faceNotFound = (error as { name?: string } | null)?.name === 'FaceNotFoundError';
    setErrorTitle(faceNotFound ? m.runner.errorTitle : m.runner.analysisFailedTitle);
    setErrorMessage(faceNotFound ? faceNotFoundMessage : m.runner.analysisFailed);
    setStep('error');
  };

  const handleImageSelected = async (file: File, source: 'upload' | 'camera') => {
    if (quiz.slug === 'blood-type' || quiz.slug === 'age-estimate' || quiz.slug === 'face-reading') {
      trackEvent('scan_start', { quiz_slug: quiz.slug, source });
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setIsScanning(true);
      setErrorMessage(null);
      setStep('scanning');
      // 나이 측정: 스캔 연출(2.4초) 동안 모델/얼굴 탐지기를 미리 받아 둔다
      if (quiz.slug === 'age-estimate') {
        import('@/lib/predictors/ageEstimate').then((m) => m.preloadAgeModels()).catch(() => {});
      }
    } else {
      console.log('Selected file:', file.name);
      
      const predictedLabel = '테스트';
      logResult(predictedLabel);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleImageSelected(file, 'upload');
  };

  const handleReset = () => {
    setResult(null);
    setIsScanning(false);
    setErrorMessage(null);
    setErrorTitle(null);
    setIsCameraOpen(false);
    setStep('upload');
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 1. Scanning Step
  if (step === 'scanning' && previewUrl && quiz.slug === 'blood-type') {
    return (
      <ScanSequence 
        imageUrl={previewUrl}
        statusMessages={m.runner.bloodStatus}
        title={m.scan.title}
        caption={m.scan.caption}
        durationMs={2400}
        accentColor={quiz.accentColor}
        labNumber={quiz.labNumber}
        onComplete={() => {
          const img = new Image();
          img.onload = async () => {
            const { predictBloodType } = await import('@/lib/predictors/bloodType');
            const prediction = predictBloodType(img);
            
            logResult(KO_LABELS[quiz.slug][prediction.key]);
            
            setResult(prediction);
            setIsScanning(false);
            setStep('result');
          };
          img.src = previewUrl;
        }}
      />
    );
  }

  if (step === 'scanning' && previewUrl && quiz.slug === 'age-estimate') {
    return (
      <ScanSequence 
        imageUrl={previewUrl}
        statusMessages={m.runner.ageStatus}
        title={m.scan.title}
        caption={m.scan.caption}
        durationMs={2400}
        accentColor={quiz.accentColor}
        labNumber={quiz.labNumber}
        onComplete={() => {
          const img = new Image();
          img.onload = async () => {
            try {
              const prediction = await withTimeout(
                import('@/lib/predictors/ageEstimate').then((p) => p.predictAge(img)),
                ANALYSIS_TIMEOUT_MS,
              );
              
              logResult(KO_LABELS[quiz.slug][prediction.key]);
              
              setResult(prediction);
              setIsScanning(false);
              setStep('result');
            } catch (error) {
              showScanError(error, m.runner.ageFaceNotFound);
            }
          };
          img.src = previewUrl;
        }}
      />
    );
  }

  if (step === 'scanning' && previewUrl && quiz.slug === 'face-reading') {
    return (
      <ScanSequence 
        imageUrl={previewUrl}
        statusMessages={m.runner.faceStatus}
        title={m.scan.title}
        caption={m.scan.caption}
        durationMs={2600}
        accentColor={quiz.accentColor}
        labNumber={quiz.labNumber}
        onComplete={() => {
          const img = new Image();
          img.onload = async () => {
            try {
              const prediction = await withTimeout(
                import('@/lib/predictors/faceReading').then((p) => p.predictFaceReading(img)),
                ANALYSIS_TIMEOUT_MS,
              );
              
              logResult(KO_LABELS[quiz.slug][prediction.key]);
              
              setResult(prediction);
              setIsScanning(false);
              setStep('result');
            } catch (error) {
              showScanError(error, m.runner.faceReadingErrorFallback);
            }
          };
          img.src = previewUrl;
        }}
      />
    );
  }

  // 2. Error Step (얼굴 미감지 등)
  if (step === 'error') {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center max-w-sm mx-auto">
        <div 
          className="w-16 h-16 rounded-full flex items-center justify-center mb-6 bg-paper border-2 shadow-sm"
          style={{ borderColor: accentColorHex }}
        >
          <span className="text-2xl">⚠️</span>
        </div>
        <h2 className="font-display font-bold text-xl mb-3 text-ink">
          {errorTitle || m.runner.errorTitle}
        </h2>
        <p className="text-sm text-inkfade mb-8 leading-relaxed">
          {errorMessage || m.runner.errorFallback}
        </p>
        <button
          onClick={handleReset}
          className="px-6 py-3 rounded-full text-sm font-semibold text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: accentColorHex }}
        >
          {m.runner.rescan}
        </button>
      </div>
    );
  }

  // 3. Result Step (결과 화면에서는 업로드 input이 전혀 렌더링되지 않음)
  if (step === 'result' && result) {
    if (quiz.slug === 'blood-type' || quiz.slug === 'age-estimate' || quiz.slug === 'face-reading') {
      const view = presentResult(m, quiz.slug, result);
      return (
        <div className="flex flex-col items-center justify-center py-16 px-6 w-full">
          <SpecimenCard
            ref={cardRef}
            imageUrl={previewUrl || undefined}
            quiz={quiz}
            m={m}
            locale={locale}
            {...view}
            cardNumber={result.cardNumber}
            rarityTier={result.rarityTier}
          />
          {text.disclaimer && (
            <div className="mt-4 px-3 py-1 rounded-full bg-line/50 text-xs text-inkfade text-center font-medium">
              {text.disclaimer}
            </div>
          )}
          <ShareButtons
            cardRef={cardRef}
            quizSlug={quiz.slug}
            quizTitle={text.title}
            locale={locale}
            m={m}
            resultKey={result.key}
            resultLabel={view.label ?? view.title}
            cardNumber={result.cardNumber}
            accentColor={quiz.accentColor}
            onReset={handleReset}
          />
          <OtherScans currentSlug={quiz.slug} locale={locale} m={m} />
        </div>
      );
    }

    const view = presentResult(m, quiz.slug, result);
    return (
      <ResultReveal
        m={m}
        accentColor={quiz.accentColor}
        labNumber={quiz.labNumber}
        label={view.label ?? view.title ?? ''}
        accuracy={view.accuracy ?? 0}
        rarityText={view.rarityText}
        imageUrl={previewUrl || undefined}
        onReset={handleReset}
        shareUrl={`/api/og?quiz=${quiz.slug}&result=${result.key}`}
      />
    );
  }

  // 4. Camera Step (실시간 카메라 촬영 화면)
  if (isCameraOpen) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6">
        <p className="catalog-tag text-xs font-medium mb-2" style={{ color: accentColorHex }}>
          [{quiz.labNumber}]
        </p>
        <h1 className="font-display font-bold text-3xl mb-8">{text.title}</h1>
        <CameraCapture
          m={m.camera}
          accentColor={quiz.accentColor}
          onCapture={(file) => {
            setIsCameraOpen(false);
            handleImageSelected(file, 'camera');
          }}
          onCancel={() => {
            setIsCameraOpen(false);
          }}
        />
      </div>
    );
  }

  // 5. Upload Step (기본 업로드 시작 화면)
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      <p className="catalog-tag text-xs font-medium mb-2" style={{ color: accentColorHex }}>
        [{quiz.labNumber}]
      </p>
      <h1 className="font-display font-bold text-3xl mb-8">{text.title}</h1>
      
      <div className="w-full max-w-sm">
        <ViewfinderFrame caption={m.runner.uploadCaption} accentColor={quiz.accentColor}>
          <div className="relative w-full h-full min-h-[200px] flex flex-col items-center justify-center">
            <svg width="64" height="64" viewBox="0 0 140 140" fill="none" className="text-line mb-4">
              <circle cx="70" cy="55" r="30" stroke="currentColor" strokeWidth="2" />
              <path d="M25 130c5-30 22-45 45-45s40 15 45 45" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="text-sm text-inkfade">{m.runner.tapToUpload}</span>
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileUpload}
            />
          </div>
        </ViewfinderFrame>
      </div>

      {/* 업로드 & 카메라 버튼 영역 */}
      <div className="flex items-center gap-3 mt-6 w-full max-w-sm">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-3 px-4 rounded-xl border border-line bg-white hover:bg-paper text-ink text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
        >
          <span>📁</span>
          <span>{m.runner.upload}</span>
        </button>
        <button
          type="button"
          onClick={() => setIsCameraOpen(true)}
          className="flex-1 py-3 px-4 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: accentColorHex }}
        >
          <span>📷</span>
          <span>{m.runner.camera}</span>
        </button>
      </div>
      
      <p className="mt-8 text-sm text-inkfade max-w-sm text-center leading-relaxed">
        {text.description}
      </p>
    </div>
  );
}
