import { AccentColor } from '@/types/quiz';

// 언어와 무관한 값만 둔다. 제목·설명 등 문구는 messages/<언어>.ts 의 quizzes[slug] 에 있다.
export interface QuizConfig {
  slug: string;
  labNumber: string;
  accentColor: AccentColor;
  modelUrl: string;
}

export const bloodTypeConfig: QuizConfig = {
  slug: 'blood-type',
  labNumber: 'LAB-01',
  accentColor: 'blood',
  modelUrl: '',
};
