// 카카오톡 공유 (Kakao JavaScript SDK).
// - JS 키(NEXT_PUBLIC_KAKAO_JS_KEY)는 브라우저 공개용 키이며, 보안은 카카오 콘솔에 등록한 도메인이 담당한다.
// - 키가 없으면(로컬/미설정) 공유 버튼 자체를 숨기도록 isKakaoEnabled()로 분기한다.
// - SDK는 결과 화면(ShareButtons)이 마운트될 때만 지연 로드한다 — 홈/퀴즈 첫 로딩에는 영향 없음.
//   클릭 시점에 await로 로드하면 PC에서 팝업이 차단될 수 있어, 미리 로드해 두고 클릭 때는 동기 호출한다.

// 반드시 process.env.NEXT_PUBLIC_* 직접 참조여야 빌드 시 인라인됨 (동적 접근 금지)
const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '';

// SDK 버전과 SRI 해시는 쌍으로 관리 (카카오 개발자 문서의 2.8.5 값, 직접 내려받아 sha384 일치 확인함)
const KAKAO_SDK_SRC = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
const KAKAO_SDK_INTEGRITY = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';

interface KakaoLink {
  mobileWebUrl: string;
  webUrl: string;
}

export interface KakaoFeedMessage {
  title: string;
  description: string;
  imageUrl: string;
  /** 이미지 원본 크기 — 지정하지 않으면 카카오가 정사각형으로 잘라 보여준다 (OG 이미지는 1200x630) */
  imageWidth: number;
  imageHeight: number;
  /** 카드 본문/버튼이 이동할 주소 (카카오 콘솔에 등록한 도메인이어야 함) */
  url: string;
  buttonTitle: string;
}

interface KakaoSdk {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share: {
    sendDefault: (settings: Record<string, unknown>) => void;
  };
}

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

export function isKakaoEnabled(): boolean {
  return KAKAO_JS_KEY.length > 0;
}

let loadPromise: Promise<KakaoSdk> | null = null;

/** SDK 로드 + 초기화 (중복 호출 안전). 실패하면 다음 호출에서 재시도할 수 있게 캐시를 비운다. */
export function loadKakao(): Promise<KakaoSdk> {
  if (!isKakaoEnabled()) return Promise.reject(new Error('Kakao JS key is not configured'));
  if (typeof window === 'undefined') return Promise.reject(new Error('Kakao SDK requires a browser'));
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<KakaoSdk>((resolve, reject) => {
    const finish = () => {
      const sdk = window.Kakao;
      if (!sdk) {
        reject(new Error('Kakao SDK did not initialize'));
        return;
      }
      try {
        if (!sdk.isInitialized()) sdk.init(KAKAO_JS_KEY);
        resolve(sdk);
      } catch (error) {
        reject(error);
      }
    };

    if (window.Kakao) {
      finish();
      return;
    }
    const script = document.createElement('script');
    script.src = KAKAO_SDK_SRC;
    script.integrity = KAKAO_SDK_INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = finish;
    script.onerror = () => reject(new Error('Failed to load Kakao SDK'));
    document.head.appendChild(script);
  }).catch((error) => {
    loadPromise = null;
    throw error;
  });

  return loadPromise;
}

/** SDK가 이미 준비된 경우에만 동기 호출 가능 (사용자 클릭 직후 호출해야 팝업이 차단되지 않음) */
export function sendKakaoFeed(message: KakaoFeedMessage): boolean {
  const sdk = typeof window !== 'undefined' ? window.Kakao : undefined;
  if (!sdk || !sdk.isInitialized()) return false;

  const link: KakaoLink = { mobileWebUrl: message.url, webUrl: message.url };
  sdk.Share.sendDefault({
    objectType: 'feed',
    content: {
      title: message.title,
      description: message.description,
      imageUrl: message.imageUrl,
      imageWidth: message.imageWidth,
      imageHeight: message.imageHeight,
      link,
    },
    buttons: [{ title: message.buttonTitle, link }],
  });
  return true;
}
