export interface Question {
  id: string;
  question: string;
  answers: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  explanation?: string;
  timeLimit?: number; // in seconds
  image?: string;
}

export interface QuizPack {
  id: string;
  name: string;
  description: string;
  author: string;
  createdAt: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  questions: Question[];
  isCustom: boolean;
  tags: string[];
  rating?: number;
  downloads?: number;
}

export interface QuizState {
  currentQuestion?: Question;
  isQuizActive: boolean;
  questionStartTime: number;
  timeRemaining: number;
  selectedAnswer?: number;
  isAnswered: boolean;
  isCorrect?: boolean;
  showExplanation: boolean;
  streak: number;
  totalQuestions: number;
  correctAnswers: number;
  currentPack?: QuizPack;
}

export interface QuizCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  questionCount: number;
}

export interface QuizSettings {
  enableQuizzes: boolean;
  questionFrequency: number; // questions per minute
  timeLimit: number; // seconds per question
  difficulty: 'adaptive' | 'easy' | 'medium' | 'hard';
  categories: string[];
  showExplanations: boolean;
  pauseOnQuestion: boolean;
}

export interface QuizAnalytics {
  totalQuestions: number;
  correctAnswers: number;
  averageResponseTime: number;
  categoryStats: Record<string, {
    total: number;
    correct: number;
    averageTime: number;
  }>;
  difficultyStats: Record<string, {
    total: number;
    correct: number;
    averageTime: number;
  }>;
  streakRecord: number;
  lastUpdated: number;
}
