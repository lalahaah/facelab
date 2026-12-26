// 한국어 사전 — 다른 언어 사전의 기준. 값은 문자열·배열·객체만 쓴다(서버 → 클라이언트 전달).
// 치환 자리는 {name}, lib/i18n.ts의 fmt()로 채운다.

import { closingLinePool, eyePhrases, faceShapePhrases, mouthPhrases, nosePhrases, type PhraseEntry } from '../config/face-reading-phrases.ts';
import { KO_LABELS } from '../lib/results/keys.ts';

const sentences = (bank: Record<'low' | 'mid' | 'high', PhraseEntry>) => ({
  low: bank.low.sentence,
  mid: bank.mid.sentence,
  high: bank.high.sentence,
});

export interface QuizText {
  title: string;
  description: string;
  resultCopyIntro: string;
  disclaimer: string;
  intro: string[]; // 긴 SEO 본문(config/quiz-content)이 없는 언어용 짧은 소개
}

const quizzes: Record<string, QuizText> = {
  'blood-type': {
    title: '혈액형 분석',
    description: '사진 한 장으로 뽑아보는 재미용 혈액형 스캔. 실제 혈액형과는 무관해요. 결과 카드는 인스타 스토리로 바로 공유!',
    resultCopyIntro: '당신의 혈액형은',
    disclaimer: '혈액형과 성격은 과학적 근거가 없어요, 재미로만 봐주세요 🩸',
    intro: [],
  },
  'age-estimate': {
    title: '나이 측정',
    description: '동안일까, 노안일까? AI 추정 연령대와 실제 나이를 비교해보세요.',
    resultCopyIntro: 'AI가 예측한 당신의 나이는',
    disclaimer: 'AI가 아직 한창 배우는 중이에요, 진짜 나이는 비밀로 해둘게요 😏',
    intro: [],
  },
  'face-reading': {
    title: '관상 리포트',
    description: '전통 관상학 x AI 재해석. 과학적 근거보다는 재미로 즐겨주세요.',
    resultCopyIntro: 'AI 관상 분석 결과, 당신은',
    disclaimer: '전통 관상 x AI 상상력의 조합이에요, 가볍게 즐겨주세요 👀',
    intro: [],
  },
};

export const ko = {
  meta: {
    ogLocale: 'ko_KR',
    inLanguage: 'ko',
    priceCurrency: 'KRW',
    browserRequirements: 'JavaScript가 켜진 최신 웹 브라우저',
    siteTitle: 'FaceLab — 사진 한 장으로 알아보는 혈액형·나이·관상',
    siteDescription: 'AI가 브라우저에서 바로 분석해요. 사진은 저장되지 않습니다. 혈액형, 나이, 관상을 무료로 확인해보세요.',
    quizFallbackTitle: '{quiz} - FaceLab',
    quizResultTitle: '{result} — FaceLab {quiz} 결과',
    quizResultDescription: '{description} 사진 한 장으로 나도 해보기.',
    quizNotFound: 'Quiz Not Found',
    resultPageTitle: '{label} 결과 해설 — FaceLab {quiz}',
  },
  quizzes,
  common: {
    footerNote: '© FaceLab. 사진은 저장되지 않으며 브라우저에서만 처리됩니다.',
    privacy: '개인정보처리방침',
    terms: '이용약관',
    about: 'About',
    backHome: '← 홈으로 돌아가기',
    scanStart: '스캔 시작 →',
  },
  // 링크 미리보기(브랜드 카드)의 두 줄 문구
  og: {
    brandLines: ['사진 한 장으로 알아보는', '혈액형 · 나이 · 관상'],
  },
  home: {
    navBlood: '혈액형',
    navAge: '나이 측정',
    navFace: '관상',
    navHow: '이용 방법',
    navStart: '스캔 시작하기',
    heroLine1: '당신의 얼굴,',
    heroLine2: '데이터로 읽어드립니다.',
    heroBody: '사진 한 장이면 충분해요. 혈액형, 나이, 관상까지 — AI가 브라우저에서 바로 분석하고, ',
    heroBodyStrong: '사진은 서버에 저장하지 않습니다.',
    heroCta: '지금 스캔하기 →',
    heroTag: '3종 분석 · 무료 · 저장 없음',
    viewfinderCaption: '사진을 올려주세요',
    catalogTitle: '3가지 스캔 중 골라보세요',
    howTitle: '이용 방법 3단계',
    steps: [
      { title: '사진 업로드', body: '정면 얼굴 사진 한 장을 올려주세요. 웹캠 촬영도 가능해요.' },
      { title: 'AI 즉시 분석', body: '사진은 브라우저 안에서만 처리돼요. 서버로 전송되거나 저장되지 않아요.' },
      { title: '결과 카드 공유', body: '인스타 스토리용 카드로 바로 저장하고 공유하세요.' },
    ],
    previewTitle: '결과는 이렇게 공유돼요',
    previewBody: '인스타그램 스토리 비율(9:16)에 맞춘 결과 카드가 자동 생성돼요. 브랜드 로고와 재분석 유도 문구가 포함되어 바이럴 루프를 만듭니다.',
    previewIntro: '당신의 혈액형은',
    previewResult: 'B형',
    previewMatch: '일치율 87%',
  },
  results: {
    labels: KO_LABELS,
    blood: {
      a: { rarity: '전체의 34%, 가장 균형 잡힌 표준형', stats: ['꼼꼼함', '책임감', '신중함'] },
      o: { rarity: '전체의 27%, 리더십 강한 타입으로 꼽혀요', stats: ['리더십', '사교성', '추진력'] },
      b: { rarity: '전체의 29%, 개성 강한 타입으로 알려져 있어요', stats: ['자유로움', '열정', '창의력'] },
      ab: { rarity: '전체의 10%만 가진 희귀한 타입', stats: ['직관력', '다재다능', '독창성'] },
    },
    ageRarity: 'AI 확신도 {n}%',
    // 관상 문장은 SEO 해설과 함께 쓰는 문구뱅크에서 가져온다
    face: {
      eye: sentences(eyePhrases),
      nose: sentences(nosePhrases),
      mouth: sentences(mouthPhrases),
      shape: sentences(faceShapePhrases),
      closing: closingLinePool,
    },
  },
  runner: {
    bloodStatus: ['얼굴 윤곽 분석 중...', '색상 패턴 대조 중...', '혈액형 패턴 매칭 중...'],
    ageStatus: ['피부 텍스처 분석 중...', '얼굴 윤곽 비교 중...', '연령대 매칭 중...'],
    faceStatus: ['얼굴 랜드마크 추출 중...', '눈코입 비율 분석 중...', '관상 리포트 작성 중...'],
    errorTitle: '얼굴을 찾지 못했어요',
    analysisFailedTitle: '분석하지 못했어요',
    analysisFailed: '분석에 필요한 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침 후 다시 시도해주세요',
    ageFaceNotFound: '얼굴을 찾지 못했어요, 얼굴이 정면으로 잘 나온 사진으로 다시 시도해주세요',
    errorFallback: '얼굴이 정면으로 잘 나온 사진으로 다시 시도해주세요.',
    faceReadingErrorFallback: '얼굴을 찾지 못했어요, 다른 사진으로 시도해주세요',
    rescan: '다시 스캔하기',
    uploadCaption: '사진을 올려주세요',
    tapToUpload: '터치하여 사진 업로드',
    upload: '사진 업로드',
    camera: '카메라로 촬영',
  },
  scan: {
    title: '분석 진행 중',
    caption: 'AI 스캔 중...',
  },
  camera: {
    unsupported: '이 브라우저에서는 카메라를 지원하지 않습니다.',
    denied: '카메라 권한이 거부되었습니다. 브라우저 설정에서 카메라 접근을 허용해주세요.',
    notFound: '사용 가능한 카메라 기기를 찾을 수 없습니다.',
    generic: '카메라를 사용할 수 없어요.',
    errorTitle: '카메라를 사용할 수 없어요',
    useUpload: '사진 업로드로 진행하기',
    close: '카메라 닫기',
    caption: '정면을 바라보고 촬영해주세요',
    connecting: '카메라 연결 중...',
    shoot: '사진 촬영',
    hint: '촬영 버튼을 눌러주세요',
  },
  card: {
    match: '일치율',
    cta: '나도 해보기',
  },
  reveal: {
    title: '분석 완료',
    caption: '결과 리포트',
    intro: '당신의 결과는',
    match: '일치율',
    rescan: '다시 스캔하기',
    share: '결과 공유하기',
  },
  share: {
    headline: 'FaceLab {quiz} 결과',
    headlineWithResult: 'FaceLab {quiz} 결과 — {result}',
    text: '{headline} · 나도 해보기 👉',
    line: 'LINE으로 보내기',
    x: 'X (트위터)',
    facebook: '페이스북',
    threads: '스레드',
    copy: '링크 복사',
    copied: '링크가 복사됐어요',
    copyFailed: '복사에 실패했어요. 다시 시도해 주세요',
    imageFailed: '이미지를 만들지 못했어요. 잠시 후 다시 시도해주세요',
    rescan: '다시 스캔하기',
    share: '결과 공유하기',
    processing: '처리 중...',
    save: '이미지 저장',
    kakao: '카카오톡으로 공유하기',
    kakaoDescription: '사진 한 장으로 해보는 무료 스캔 · 사진은 서버에 저장되지 않아요',
    kakaoButton: '나도 해보기',
    kakaoNotReady: '카카오톡을 준비 중이에요. 잠시 후 다시 눌러 주세요',
    kakaoFailed: '카카오톡 공유를 열지 못했어요',
  },
  otherScans: {
    heading: '다른 스캔도 해보기',
  },
  quizContent: {
    faqHeading: '자주 묻는 질문',
  },
  resultPage: {
    tipHeading: '이렇게 즐겨 보세요',
    ctaTitle: '나는 어떤 결과가 나올까요?',
    ctaBody: '사진 한 장이면 충분해요. 사진은 서버에 저장되지 않아요.',
    ctaButton: '{quiz} 해보기 →',
    siblingsHeading: '{heading}, 다른 결과도 살펴보세요',
    otherHeading: '다른 스캔도 해보기',
  },
};

export type Messages = typeof ko;
