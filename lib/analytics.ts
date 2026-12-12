// GA4 이벤트 전송 유틸.
// gtag 스니펫은 app/layout.tsx에서 NEXT_PUBLIC_GA_MEASUREMENT_ID가 있을 때만 삽입된다(afterInteractive).
// 스니펫의 `function gtag`가 전역(window.gtag)으로 노출되므로 그걸 그대로 감싼다 — 추가 의존성 없음.
// GA 미설정(로컬/미리보기)이거나 gtag가 아직 로드되지 않았으면 조용히 무시한다.
//
// 개인정보: 이벤트에는 사진/얼굴 데이터를 절대 싣지 않는다. 퀴즈 slug, 결과 라벨(예: "AB형"), 희귀도 같은 집계용 값만 사용.

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: 'event', eventName: string, params?: EventParams) => void;
  }
}

/** FaceLab에서 사용하는 GA4 이벤트 (이름 변경 시 GA4 리포트가 끊기므로 함부로 바꾸지 말 것) */
export type AnalyticsEvent =
  | 'scan_start' // 사진 선택/촬영 완료 → 스캔 시작. { quiz_slug, source: 'upload' | 'camera' }
  | 'scan_error' // 분석 실패(얼굴 미검출 등). { quiz_slug }
  | 'result_view' // 결과 카드 노출. { quiz_slug, result_label, rarity_tier }
  | 'share_click' // "결과 공유하기" 클릭. { quiz_slug }
  | 'share_complete' // 공유 완료(기기 공유창/다운로드 폴백) 또는 PC 메뉴 선택. { quiz_slug, method: 'native' | 'download' | 'x' | 'facebook' | 'threads' | 'copy' | 'kakao' }
  | 'save_click' // "이미지 저장" 클릭. { quiz_slug }
  | 'cross_link_click'; // 결과 화면 "다른 스캔도 해보기" 클릭. { quiz_slug: 현재 퀴즈, target_slug: 이동할 퀴즈 }

export function trackEvent(name: AnalyticsEvent, params?: EventParams): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[analytics]', name, params);
  }
  try {
    window.gtag?.('event', name, params);
  } catch (error) {
    // 분석 실패가 사용자 기능을 막으면 안 됨
    console.error('Failed to send analytics event', error);
  }
}
