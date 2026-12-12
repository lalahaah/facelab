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

type Keypoint = { name?: string; x: number; y: number };

/**
 * 오검출 걸러내기: BlazeFace는 구름·음식·건물 같은 사물 사진에도 박스를 내는 경우가 있다(풍경/사물 사진 260장 중 약 6%).
 * 진짜 얼굴이면 눈·코·입 랜드마크가 정상 배치(눈이 수평, 눈 사이 간격/입 위치가 박스 대비 일정 비율, 코가 눈과 입 사이)라서
 * 그 기하 조건으로 필터링한다. 실측: 정렬된 얼굴 293개 중 290개 통과(99%), 오검출 16개 중 2개만 통과.
 */
function hasPlausibleFaceGeometry(box: FaceBox, keypoints: Keypoint[]): boolean {
  const kp = (name: string) => keypoints.find((k) => k.name === name);
  const rightEye = kp('rightEye');
  const leftEye = kp('leftEye');
  const nose = kp('noseTip');
  const mouth = kp('mouthCenter');
  if (!rightEye || !leftEye || !nose || !mouth) return false;

  const eyeMidX = (rightEye.x + leftEye.x) / 2;
  const eyeMidY = (rightEye.y + leftEye.y) / 2;
  const eyeDist = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);
  const tilt = Math.abs((Math.atan2(leftEye.y - rightEye.y, leftEye.x - rightEye.x) * 180) / Math.PI);
  const tiltFromHorizontal = Math.min(tilt, 180 - tilt);

  const inside = [rightEye, leftEye, nose, mouth].every(
    (p) =>
      p.x >= box.xMin - 0.05 * box.width &&
      p.x <= box.xMin + 1.05 * box.width &&
      p.y >= box.yMin - 0.05 * box.height &&
      p.y <= box.yMin + 1.05 * box.height,
  );
  const eyeRatio = eyeDist / box.width;
  const mouthDrop = (mouth.y - eyeMidY) / box.height;
  const mouthOffset = Math.abs(mouth.x - eyeMidX) / Math.max(eyeDist, 1);

  return (
    inside &&
    nose.y > eyeMidY &&
    nose.y < mouth.y &&
    eyeRatio >= 0.25 &&
    eyeRatio <= 0.65 &&
    tiltFromHorizontal <= 35 &&
    mouthDrop >= 0.15 &&
    mouthDrop <= 0.7 &&
    mouthOffset <= 0.8
  );
}

/** 사진에서 가장 큰 (그럴듯한) 얼굴의 박스를 반환. 얼굴이 없거나 오검출뿐이면 null */
export async function detectLargestFace(image: HTMLImageElement): Promise<FaceBox | null> {
  const detector = await getFaceDetector();
  const faces = await detector.estimateFaces(image);
  if (!faces || faces.length === 0) return null;

  let largest: FaceBox | null = null;
  for (const face of faces) {
    const box: FaceBox = { xMin: face.box.xMin, yMin: face.box.yMin, width: face.box.width, height: face.box.height };
    if (!hasPlausibleFaceGeometry(box, face.keypoints as Keypoint[])) continue;
    if (!largest || box.width * box.height > largest.width * largest.height) largest = box;
  }
  return largest;
}
