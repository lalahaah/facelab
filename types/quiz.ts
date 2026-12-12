export type AccentColor = 'scan' | 'blood' | 'amber' | 'jade';

// ───────── SEO 콘텐츠 (config/quiz-content/*.ts) ─────────
// 퀴즈 설명·FAQ·결과 유형 해설. 서버 컴포넌트에서만 사용한다.
// (config/quizzes 와 분리한 이유: 그쪽은 클라이언트 컴포넌트가 import 해서 본문이 JS 번들에 실린다)

export interface QuizFaqItem {
  question: string;
  answer: string;
}

export interface QuizContentSection {
  heading: string;
  paragraphs?: string[];
  items?: { title: string; body: string }[]; // body의 줄바꿈(\n)은 그대로 표시된다
}

export interface QuizResultType {
  slug: string; // URL 조각: /quiz/<quiz-slug>/<slug>
  label: string; // 사람이 읽는 결과 이름 (결과 카드의 이름과 같거나 풀어 쓴 이름)
  headline: string; // 한 줄 요약
  description: string; // meta description (120자 안팎)
  traits: string[]; // 키워드 칩
  paragraphs: string[]; // 본문
  tip: string; // 재미/활용 팁
}

export interface QuizContent {
  metaTitle: string; // 퀴즈 페이지 <title>
  metaDescription: string; // 퀴즈 페이지 meta description
  introHeading: string;
  intro: string[];
  sections: QuizContentSection[];
  resultsHeading: string;
  resultsIntro: string;
  resultNote: string; // 모든 결과 유형 페이지에 공통으로 붙는 안내(재미용 고지 등)
  results: QuizResultType[];
  faq: QuizFaqItem[];
}
