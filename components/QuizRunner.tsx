'use client';

import React, { useEffect, useRef, useState } from 'react';
import { QuizConfig } from '@/config/quizzes';
import { AccentColor } from '@/types/quiz';
import ViewfinderFrame from './ViewfinderFrame';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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

export default function QuizRunner({ quiz, locale, m }: QuizRunnerProps) {
  const text = m.quizzes[quiz.slug];
  const [step, setStep] = useState<QuizStep>('upload');
  const [result, setResult] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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
    trackEvent('result_view', {
      quiz_slug: quiz.slug,
      result_label: result.label ?? result.title,
      rarity_tier: result.rarityTier,
    });
  }, [step, result, quiz.slug]);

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
      try {
        await addDoc(collection(db, 'quiz_results'), {
          quizSlug: quiz.slug,
          resultLabel: predictedLabel,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Failed to log quiz result to Firestore', error);
      }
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
            
            try {
              await addDoc(collection(db, 'quiz_results'), {
                quizSlug: quiz.slug,
                resultLabel: prediction.label,
                createdAt: serverTimestamp(),
              });
            } catch (error) {
              console.error('Failed to log quiz result to Firestore', error);
            }
            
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
              const { predictAge } = await import('@/lib/predictors/ageEstimate');
              const prediction = await predictAge(img);
              
              try {
                await addDoc(collection(db, 'quiz_results'), {
                  quizSlug: quiz.slug,
                  resultLabel: prediction.label,
                  createdAt: serverTimestamp(),
                });
              } catch (error) {
                console.error('Failed to log quiz result to Firestore', error);
              }
              
              setResult(prediction);
              setIsScanning(false);
              setStep('result');
            } catch (error) {
              console.error('Failed to predict age', error);
              trackEvent('scan_error', { quiz_slug: quiz.slug });
              setIsScanning(false);
              // 얼굴 미검출은 안내 화면으로 (그 외 오류는 기존 동작 유지)
              if ((error as { name?: string } | null)?.name === 'FaceNotFoundError') {
                setErrorMessage((error as Error).message);
                setStep('error');
              }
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
              const { predictFaceReading } = await import('@/lib/predictors/faceReading');
              const prediction = await predictFaceReading(img);
              
              try {
                await addDoc(collection(db, 'quiz_results'), {
                  quizSlug: quiz.slug,
                  resultLabel: prediction.title,
                  createdAt: serverTimestamp(),
                });
              } catch (error) {
                console.error('Failed to log quiz result to Firestore', error);
              }
              
              setResult(prediction);
              setIsScanning(false);
              setStep('result');
            } catch (error: any) {
              console.error('Failed to predict face reading', error);
              trackEvent('scan_error', { quiz_slug: quiz.slug });
              setIsScanning(false);
              setErrorMessage(error?.message || m.runner.faceReadingErrorFallback);
              setStep('error');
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
          {m.runner.errorTitle}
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
      return (
        <div className="flex flex-col items-center justify-center py-16 px-6 w-full">
          <SpecimenCard
            ref={cardRef}
            imageUrl={previewUrl || undefined}
            quiz={quiz}
            m={m}
            label={result.label}
            title={result.title}
            accuracy={result.accuracy}
            rarityText={result.rarityText}
            cardNumber={result.cardNumber}
            stats={result.stats}
            paragraphs={result.paragraphs}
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
            m={m}
            resultLabel={result.label ?? result.title}
            cardNumber={result.cardNumber}
            accentColor={quiz.accentColor}
            onReset={handleReset}
          />
          <OtherScans currentSlug={quiz.slug} locale={locale} m={m} />
        </div>
      );
    }

    return (
      <ResultReveal
        m={m}
        accentColor={quiz.accentColor}
        labNumber={quiz.labNumber}
        label={result.label}
        accuracy={result.accuracy}
        rarityText={result.rarityText}
        imageUrl={previewUrl || undefined}
        onReset={handleReset}
        shareUrl={`/api/og?quiz=${quiz.slug}&result=${result.label}&accuracy=${result.accuracy}`}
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
