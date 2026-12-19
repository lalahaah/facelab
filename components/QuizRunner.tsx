'use client';

import React, { useEffect, useRef, useState } from 'react';
import { QuizConfig } from '@/config/quizzes';
import { AccentColor } from '@/types/quiz';
import ViewfinderFrame from './ViewfinderFrame';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { trackEvent } from '@/lib/analytics';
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

// 카카오톡/인스타/페이스북/라인/네이버/다음 등 인앱 브라우저는 getUserMedia(실시간 카메라)가
// 막히거나 불안정한 경우가 많다 → 이런 환경에서는 기기 기본 카메라 앱(capture 입력)으로 바로 연결한다.
// UA 기반 휴리스틱이므로 놓치는 경우는 CameraCapture 오류 화면의 "기본 카메라 앱으로 촬영하기"가 받아 준다.
const IN_APP_BROWSER_RE = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|DaumApps|Snapchat|; wv\)/i;

function shouldUseNativeCamera(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true;
  return IN_APP_BROWSER_RE.test(navigator.userAgent);
}

interface QuizRunnerProps {
  quiz: QuizConfig;
}

type QuizStep = 'upload' | 'scanning' | 'result' | 'error';

export default function QuizRunner({ quiz }: QuizRunnerProps) {
  const [step, setStep] = useState<QuizStep>('upload');
  const [result, setResult] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);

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

  // 기기 기본 카메라 앱으로 촬영한 사진 (input capture="user")
  const handleNativeCameraSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 같은 사진을 다시 고르거나 촬영해도 change가 발생하도록
    if (!file) return;
    setIsCameraOpen(false);
    handleImageSelected(file, 'camera');
  };

  const handleCameraButton = () => {
    if (shouldUseNativeCamera()) {
      nativeCameraInputRef.current?.click();
    } else {
      setIsCameraOpen(true);
    }
  };

  const nativeCameraInput = (
    <input
      ref={nativeCameraInputRef}
      type="file"
      accept="image/*"
      capture="user"
      className="hidden"
      onChange={handleNativeCameraSelected}
    />
  );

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
        statusMessages={['얼굴 윤곽 분석 중...', '색상 패턴 대조 중...', '혈액형 패턴 매칭 중...']}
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
        statusMessages={['피부 텍스처 분석 중...', '얼굴 윤곽 비교 중...', '연령대 매칭 중...']}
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
        statusMessages={['얼굴 랜드마크 추출 중...', '눈코입 비율 분석 중...', '관상 리포트 작성 중...']}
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
              setErrorMessage(error?.message || '얼굴을 찾지 못했어요, 다른 사진으로 시도해주세요');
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
          얼굴을 찾지 못했어요
        </h2>
        <p className="text-sm text-inkfade mb-8 leading-relaxed">
          {errorMessage || '얼굴이 정면으로 잘 나온 사진으로 다시 시도해주세요.'}
        </p>
        <button
          onClick={handleReset}
          className="px-6 py-3 rounded-full text-sm font-semibold text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: accentColorHex }}
        >
          다시 스캔하기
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
            label={result.label}
            title={result.title}
            accuracy={result.accuracy}
            rarityText={result.rarityText}
            cardNumber={result.cardNumber}
            stats={result.stats}
            paragraphs={result.paragraphs}
            rarityTier={result.rarityTier}
          />
          {quiz.disclaimer && (
            <div className="mt-4 px-3 py-1 rounded-full bg-line/50 text-xs text-inkfade text-center font-medium">
              {quiz.disclaimer}
            </div>
          )}
          <ShareButtons
            cardRef={cardRef}
            quizSlug={quiz.slug}
            resultLabel={result.label ?? result.title}
            cardNumber={result.cardNumber}
            accentColor={quiz.accentColor}
            onReset={handleReset}
          />
          <OtherScans currentSlug={quiz.slug} />
        </div>
      );
    }

    return (
      <ResultReveal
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
        <h1 className="font-display font-bold text-3xl mb-8">{quiz.title}</h1>
        <CameraCapture
          accentColor={quiz.accentColor}
          onCapture={(file) => {
            setIsCameraOpen(false);
            handleImageSelected(file, 'camera');
          }}
          onCancel={() => {
            setIsCameraOpen(false);
          }}
          onNativeCamera={() => nativeCameraInputRef.current?.click()}
        />
        {nativeCameraInput}
      </div>
    );
  }

  // 5. Upload Step (기본 업로드 시작 화면)
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      <p className="catalog-tag text-xs font-medium mb-2" style={{ color: accentColorHex }}>
        [{quiz.labNumber}]
      </p>
      <h1 className="font-display font-bold text-3xl mb-8">{quiz.title}</h1>
      
      <div className="w-full max-w-sm">
        <ViewfinderFrame caption="사진을 올려주세요" accentColor={quiz.accentColor}>
          <div className="relative w-full h-full min-h-[200px] flex flex-col items-center justify-center">
            <svg width="64" height="64" viewBox="0 0 140 140" fill="none" className="text-line mb-4">
              <circle cx="70" cy="55" r="30" stroke="currentColor" strokeWidth="2" />
              <path d="M25 130c5-30 22-45 45-45s40 15 45 45" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="text-sm text-inkfade">터치하여 사진 업로드</span>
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
          <span>사진 업로드</span>
        </button>
        <button
          type="button"
          onClick={handleCameraButton}
          className="flex-1 py-3 px-4 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: accentColorHex }}
        >
          <span>📷</span>
          <span>카메라로 촬영</span>
        </button>
        {nativeCameraInput}
      </div>
      
      <p className="mt-8 text-sm text-inkfade max-w-sm text-center leading-relaxed">
        {quiz.description}
      </p>
    </div>
  );
}
