import '@tensorflow/tfjs';
import * as faceDetection from '@tensorflow-models/face-detection';

// 얼굴 위치 탐지기 (BlazeFace, 브라우저 tfjs 런타임). 처음 한 번만 로드하고 재사용한다.
// 나이 측정의 전처리용. (관상 퀴즈는 lib/predictors/faceReading.ts에 자체 탐지기가 있음)

let detectorPromise: Promise<faceDetection.FaceDetector> | null = null;

export function getFaceDetector(): Promise<faceDetection.FaceDetector> {
  if (!detectorPromise) {
    detectorPromise = faceDetection
      .createDetector(faceDetection.SupportedModels.MediaPipeFaceDetector, { runtime: 'tfjs' })
      .catch((error) => {
        // 네트워크 실패 등으로 로드가 깨졌을 때 다음 시도에서 다시 받을 수 있게 캐시를 비운다
        detectorPromise = null;
        throw error;
      });
  }
  return detectorPromise;
}

export interface FaceBox {
  xMin: number;
  yMin: number;
  width: number;
  height: number;
}

/** 사진에서 가장 큰 얼굴의 박스를 반환. 얼굴이 없으면 null */
export async function detectLargestFace(image: HTMLImageElement): Promise<FaceBox | null> {
  const detector = await getFaceDetector();
  const faces = await detector.estimateFaces(image);
  if (!faces || faces.length === 0) return null;

  let largest = faces[0].box;
  for (let i = 1; i < faces.length; i++) {
    const box = faces[i].box;
    if (box.width * box.height > largest.width * largest.height) largest = box;
  }
  return { xMin: largest.xMin, yMin: largest.yMin, width: largest.width, height: largest.height };
}
