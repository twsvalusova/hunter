import rawQuestions from './questions.json';
import { QUESTION_IMAGES } from './questionImages';
import type { Question } from '../types/exam';
import type { ImageSourcePropType } from 'react-native';

export const EXAM_MODULES = [
  'M1: PO',
  'M2: PZaB',
  'M3: SoZaCHZ',
  'M4: LZaPP',
  'M5: PK',
  'M6: PP',
  'M7: PS',
] as const;

export const QUESTIONS_PER_MODULE = 10;

export const QUESTIONS: Question[] = rawQuestions as Question[];

export const QUESTIONS_BY_ID: Map<number, Question> = new Map(
  QUESTIONS.map((q) => [q.id, q])
);

export interface CategoryMeta {
  name: string;
  slug: string;
  subtitle: string;
  count: number;
}

const CATEGORY_SUBTITLES: Record<string, string> = {
  'M1: PO': 'Poľovnícka osveta, tradície a etika',
  'M2: PZaB': 'Poľovnícka zoológia a biológia zveri',
  'M3: SoZaCHZ': 'Starostlivosť o zver, hygiena a choroby',
  'M4: LZaPP': 'Lov zveri a poľovnícke plánovanie',
  'M5: PK': 'Poľovnícka kynológia a plemená psov',
  'M6: PP': 'Poľovnícke právo a legislatíva',
  'M7: PS': 'Poľovnícke strelectvo a zbrane',
  'Doplňujúce otázky': 'Doplňujúci okruh skúšobných otázok',
  'Poľovnícke otázky': 'Súhrnné poľovnícke vedomosti',
  'MY e-ducation otázky': 'Doplnkové otázky MY e-ducation',
  Biológia: 'Biológia a ekológia zveri',
  Lov: 'Spôsoby lovu a bezpečnostné zásady',
  Plánovanie: 'Poľovnícke plánovanie a chov',
  Kynológia: 'Výcvik a použitie poľovných psov',
  Právo: 'Právne predpisy a priestupky',
};

export function toCategorySlug(category: string): string {
  return encodeURIComponent(category);
}

export function fromCategorySlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const CATEGORIES: CategoryMeta[] = (() => {
  const counts = new Map<string, number>();
  for (const q of QUESTIONS) {
    counts.set(q.category, (counts.get(q.category) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([name, count]) => ({
    name,
    slug: toCategorySlug(name),
    subtitle: CATEGORY_SUBTITLES[name] ?? 'Skúšobný okruh otázok',
    count,
  }));
})();

export function getQuestionImage(question: Question): ImageSourcePropType | undefined {
  if (!question.hasImage) return undefined;
  return QUESTION_IMAGES[question.id];
}
