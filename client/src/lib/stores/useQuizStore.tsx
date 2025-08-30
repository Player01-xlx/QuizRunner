import { create } from "zustand";
import { QuizState, Question, QuizPack, QuizSettings, QuizAnalytics } from "../../types/quiz";
import { getRandomQuestions, calculateDifficulty } from "../quizLogic";

interface QuizStore extends QuizState {
  // Quiz settings
  settings: QuizSettings;
  analytics: QuizAnalytics;
  
  // Available quiz packs
  availablePacks: QuizPack[];
  
  // Actions
  initializeQuiz: () => void;
  startQuestion: () => void;
  answerQuestion: (answerIndex: number) => void;
  skipQuestion: () => void;
  endQuiz: () => void;
  
  // Quiz management
  loadQuizPack: (pack: QuizPack) => void;
  addCustomPack: (pack: QuizPack) => void;
  removeCustomPack: (packId: string) => void;
  
  // Settings
  updateSettings: (settings: Partial<QuizSettings>) => void;
  
  // Analytics
  updateAnalytics: (correct: boolean, responseTime: number, category: string, difficulty: string) => void;
  getRecommendedDifficulty: () => 'easy' | 'medium' | 'hard';
}

const defaultSettings: QuizSettings = {
  enableQuizzes: true,
  questionFrequency: 1, // 1 question per minute of gameplay
  timeLimit: 10, // 10 seconds per question
  difficulty: 'adaptive',
  categories: ['general', 'science', 'history', 'geography', 'sports', 'entertainment'],
  showExplanations: true,
  pauseOnQuestion: false,
};

const defaultAnalytics: QuizAnalytics = {
  totalQuestions: 0,
  correctAnswers: 0,
  averageResponseTime: 0,
  categoryStats: {},
  difficultyStats: {},
  streakRecord: 0,
  lastUpdated: Date.now(),
};

const initialQuizState: QuizState = {
  currentQuestion: undefined,
  isQuizActive: false,
  questionStartTime: 0,
  timeRemaining: 0,
  selectedAnswer: undefined,
  isAnswered: false,
  isCorrect: undefined,
  showExplanation: false,
  streak: 0,
  totalQuestions: 0,
  correctAnswers: 0,
  currentPack: undefined,
};

export const useQuizStore = create<QuizStore>((set, get) => ({
  ...initialQuizState,
  settings: defaultSettings,
  analytics: defaultAnalytics,
  availablePacks: [],

  initializeQuiz: () => {
    set({ ...initialQuizState });
  },

  startQuestion: () => {
    const { availablePacks, settings } = get();
    
    if (!settings.enableQuizzes || availablePacks.length === 0) {
      return;
    }

    // Get difficulty based on settings
    let targetDifficulty: 'easy' | 'medium' | 'hard' = 'medium';
    if (settings.difficulty === 'adaptive') {
      targetDifficulty = get().getRecommendedDifficulty();
    } else {
      targetDifficulty = settings.difficulty;
    }

    // Get random question from available packs
    const availableQuestions: Question[] = [];
    availablePacks.forEach(pack => {
      pack.questions.forEach(question => {
        if (settings.categories.includes(question.category) && 
            (question.difficulty === targetDifficulty || settings.difficulty === 'adaptive')) {
          availableQuestions.push(question);
        }
      });
    });

    if (availableQuestions.length === 0) {
      console.warn('No questions available for current settings');
      return;
    }

    const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    const timeLimit = randomQuestion.timeLimit || settings.timeLimit;

    set({
      currentQuestion: randomQuestion,
      isQuizActive: true,
      questionStartTime: Date.now(),
      timeRemaining: timeLimit,
      selectedAnswer: undefined,
      isAnswered: false,
      isCorrect: undefined,
      showExplanation: false,
    });

    // Start countdown timer
    const interval = setInterval(() => {
      const state = get();
      if (!state.isQuizActive || state.isAnswered) {
        clearInterval(interval);
        return;
      }

      const newTimeRemaining = state.timeRemaining - 0.1;
      if (newTimeRemaining <= 0) {
        clearInterval(interval);
        // Auto-skip question when time runs out
        get().skipQuestion();
      } else {
        set({ timeRemaining: newTimeRemaining });
      }
    }, 100);
  },

  answerQuestion: (answerIndex: number) => {
    const { currentQuestion, questionStartTime, isAnswered } = get();
    
    if (!currentQuestion || isAnswered) return;

    const responseTime = (Date.now() - questionStartTime) / 1000;
    const isCorrect = answerIndex === currentQuestion.correctAnswer;

    set((state) => ({
      selectedAnswer: answerIndex,
      isAnswered: true,
      isCorrect,
      showExplanation: state.settings.showExplanations && !!currentQuestion.explanation,
      streak: isCorrect ? state.streak + 1 : 0,
      totalQuestions: state.totalQuestions + 1,
      correctAnswers: isCorrect ? state.correctAnswers + 1 : state.correctAnswers,
    }));

    // Update analytics
    get().updateAnalytics(isCorrect, responseTime, currentQuestion.category, currentQuestion.difficulty);

    // Auto-close quiz after showing result
    setTimeout(() => {
      set({
        isQuizActive: false,
        currentQuestion: undefined,
        showExplanation: false,
      });
    }, get().settings.showExplanations ? 3000 : 1500);
  },

  skipQuestion: () => {
    const { currentQuestion, questionStartTime } = get();
    
    if (!currentQuestion) return;

    const responseTime = (Date.now() - questionStartTime) / 1000;

    set((state) => ({
      selectedAnswer: undefined,
      isAnswered: true,
      isCorrect: false,
      streak: 0,
      totalQuestions: state.totalQuestions + 1,
    }));

    // Update analytics as incorrect
    get().updateAnalytics(false, responseTime, currentQuestion.category, currentQuestion.difficulty);

    // Auto-close quiz
    setTimeout(() => {
      set({
        isQuizActive: false,
        currentQuestion: undefined,
      });
    }, 1000);
  },

  endQuiz: () => {
    set({
      isQuizActive: false,
      currentQuestion: undefined,
      showExplanation: false,
    });
  },

  loadQuizPack: (pack: QuizPack) => {
    set({ currentPack: pack });
  },

  addCustomPack: (pack: QuizPack) => {
    set((state) => ({
      availablePacks: [...state.availablePacks, { ...pack, isCustom: true }]
    }));
  },

  removeCustomPack: (packId: string) => {
    set((state) => ({
      availablePacks: state.availablePacks.filter(pack => pack.id !== packId)
    }));
  },

  updateSettings: (newSettings: Partial<QuizSettings>) => {
    set((state) => ({
      settings: { ...state.settings, ...newSettings }
    }));
  },

  updateAnalytics: (correct: boolean, responseTime: number, category: string, difficulty: string) => {
    set((state) => {
      const analytics = { ...state.analytics };
      
      // Update overall stats
      analytics.totalQuestions += 1;
      if (correct) analytics.correctAnswers += 1;
      
      // Update average response time
      const totalTime = analytics.averageResponseTime * (analytics.totalQuestions - 1) + responseTime;
      analytics.averageResponseTime = totalTime / analytics.totalQuestions;
      
      // Update category stats
      if (!analytics.categoryStats[category]) {
        analytics.categoryStats[category] = { total: 0, correct: 0, averageTime: 0 };
      }
      const catStats = analytics.categoryStats[category];
      const catTotalTime = catStats.averageTime * catStats.total + responseTime;
      catStats.total += 1;
      if (correct) catStats.correct += 1;
      catStats.averageTime = catTotalTime / catStats.total;
      
      // Update difficulty stats
      if (!analytics.difficultyStats[difficulty]) {
        analytics.difficultyStats[difficulty] = { total: 0, correct: 0, averageTime: 0 };
      }
      const diffStats = analytics.difficultyStats[difficulty];
      const diffTotalTime = diffStats.averageTime * diffStats.total + responseTime;
      diffStats.total += 1;
      if (correct) diffStats.correct += 1;
      diffStats.averageTime = diffTotalTime / diffStats.total;
      
      // Update streak record
      if (state.streak > analytics.streakRecord) {
        analytics.streakRecord = state.streak;
      }
      
      analytics.lastUpdated = Date.now();
      
      return { analytics };
    });
  },

  getRecommendedDifficulty: () => {
    const { analytics } = get();
    
    if (analytics.totalQuestions < 10) {
      return 'easy'; // Start with easy questions
    }
    
    const accuracy = analytics.correctAnswers / analytics.totalQuestions;
    const avgResponseTime = analytics.averageResponseTime;
    
    // Adaptive difficulty based on performance
    if (accuracy > 0.8 && avgResponseTime < 5) {
      return 'hard';
    } else if (accuracy > 0.6 && avgResponseTime < 8) {
      return 'medium';
    } else {
      return 'easy';
    }
  },
}));
