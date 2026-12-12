import { load, CustomMobileNet } from '@teachablemachine/image';
import { generateCardNumber } from './hash';
import { detectLargestFace, getFaceDetector } from './faceDetector';

// 모델은 UTKFace처럼 얼굴이 프레임을 꽉 채운 사진으로 학습됐다. 일반 사진을 통째로 넣으면
// 정확도가 크게 떨어지고(특히 20대가 거의 안 나옴) 얼굴 검출 → 학습 프레임으로 크롭 후 입력하면 회복된다.
// 크롭 한 변 = 검출 박스 폭 × CROP_SCALE. 값은 UTKFace 정렬 크롭 이미지에서 (이미지 폭 / 검출 박스 폭) 중앙값(≈0.99)으로 보정.
const CROP_SCALE = 0.99;
const MODEL_INPUT_SIZE = 224;

export class FaceNotFoundError extends Error {
  constructor() {
    super('얼굴을 찾지 못했어요, 얼굴이 정면으로 잘 나온 사진으로 다시 시도해주세요');
    this.name = 'FaceNotFoundError';
  }
}

/** 검출된 얼굴을 중심으로 정사각형 크롭 (사진 밖으로 나가는 부분은 중립 회색으로 채움) */
function cropToFace(image: HTMLImageElement, box: { xMin: number; yMin: number; width: number; height: number }): HTMLCanvasElement {
  const side = box.width * CROP_SCALE;
  const sx = box.xMin + box.width / 2 - side / 2;
  const sy = box.yMin + box.height / 2 - side / 2;

  const canvas = document.createElement('canvas');
  canvas.width = MODEL_INPUT_SIZE;
  canvas.height = MODEL_INPUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);

  // 원본 이미지와 겹치는 부분만 그려서 비율이 틀어지지 않게 한다
  const imgW = image.naturalWidth || image.width;
  const imgH = image.naturalHeight || image.height;
  const ix0 = Math.max(0, sx);
  const iy0 = Math.max(0, sy);
  const ix1 = Math.min(imgW, sx + side);
  const iy1 = Math.min(imgH, sy + side);
  if (ix1 <= ix0 || iy1 <= iy0) throw new FaceNotFoundError();
  const k = MODEL_INPUT_SIZE / side;
  ctx.drawImage(image, ix0, iy0, ix1 - ix0, iy1 - iy0, (ix0 - sx) * k, (iy0 - sy) * k, (ix1 - ix0) * k, (iy1 - iy0) * k);
  return canvas;
}

export interface AgePrediction {
  label: string;
  accuracy: number;
  cardNumber: string;
  stats: { label: string; value: number }[];
  rarityTier: 'common' | 'uncommon' | 'rare';
  rarityText: string;
}

let modelPromise: Promise<CustomMobileNet> | null = null;

function getModel(): Promise<CustomMobileNet> {
  if (!modelPromise) {
    const modelURL = '/models/age-estimate/model.json';
    const metadataURL = '/models/age-estimate/metadata.json';
    modelPromise = load(modelURL, metadataURL);
  }
  return modelPromise;
}

/**
 * 모델 미리 로드 + 워밍업. 사진을 고르는 순간(스캔 연출 2.4초 동안) 호출해 두면
 * 모델 다운로드와 첫 추론 지연(WebGL 셰이더 컴파일)이 연출 시간에 가려진다. 실패해도 조용히 무시(실제 예측 때 다시 시도).
 */
export function preloadAgeModels(): void {
  Promise.all([getModel(), getFaceDetector()])
    .then(async ([model, detector]) => {
      const canvas = document.createElement('canvas');
      canvas.width = MODEL_INPUT_SIZE;
      canvas.height = MODEL_INPUT_SIZE;
      await model.predict(canvas);
      await detector.estimateFaces(canvas);
    })
    .catch(() => {});
}

export async function predictAge(imageElement: HTMLImageElement): Promise<AgePrediction> {
  const [model, faceBox] = await Promise.all([getModel(), detectLargestFace(imageElement)]);
  if (!faceBox) throw new FaceNotFoundError();
  const predictions = await model.predict(cropToFace(imageElement, faceBox));

  // 확률 내림차순 정렬
  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);

  const top = sorted[0];
  const label = top ? top.className : '알 수 없음';
  const accuracy = top ? Math.round(top.probability * 100) : 0;

  const stats = sorted.map((p) => ({
    label: p.className,
    value: Math.round(p.probability * 100),
  }));

  const cardNumber = generateCardNumber(imageElement);

  let rarityTier: 'common' | 'uncommon' | 'rare' = 'common';
  if (accuracy >= 80) {
    rarityTier = 'rare';
  } else if (accuracy >= 55) {
    rarityTier = 'uncommon';
  }

  // 모델이 출력한 확률일 뿐 실제 적중률이 아니다(평균 확신도 약 92% vs 실측 정확도 약 68%) — '신뢰도' 대신 '확신도'로 표기
  const rarityText = `AI 확신도 ${accuracy}%`;

  return {
    label,
    accuracy,
    cardNumber,
    stats,
    rarityTier,
    rarityText,
  };
}
