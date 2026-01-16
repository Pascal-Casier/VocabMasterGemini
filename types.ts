
export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Dictionary {
  id: string;
  name: string;
  description?: string;
  userId: string;
  createdAt: number;
}

export interface Word {
  id: string;
  dictionaryId: string;
  french: string;
  translation: string;
  note?: string;
  masteryLevel: number; // 1 to 5
  correctCount: number;
  attempts: number;
  lastTestedAt?: number;
}

export interface QuizQuestion {
  wordId: string;
  question: string;
  correctAnswer: string;
  options: string[];
}

export type AppState = {
  user: User | null;
  dictionaries: Dictionary[];
  words: Word[];
};
