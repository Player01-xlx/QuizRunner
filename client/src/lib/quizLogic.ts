import { Question, QuizPack, QuizCategory } from "../types/quiz";

// Quiz categories with their themes and colors
export const QUIZ_CATEGORIES: QuizCategory[] = [
  {
    id: 'general',
    name: 'General Knowledge',
    icon: '🧠',
    color: '#3B82F6',
    description: 'Mixed questions from various topics',
    questionCount: 0,
  },
  {
    id: 'science',
    name: 'Science',
    icon: '🔬',
    color: '#10B981',
    description: 'Physics, Chemistry, Biology, and more',
    questionCount: 0,
  },
  {
    id: 'history',
    name: 'History',
    icon: '📚',
    color: '#F59E0B',
    description: 'Historical events and figures',
    questionCount: 0,
  },
  {
    id: 'geography',
    name: 'Geography',
    icon: '🌍',
    color: '#8B5CF6',
    description: 'Countries, capitals, and landmarks',
    questionCount: 0,
  },
  {
    id: 'sports',
    name: 'Sports',
    icon: '⚽',
    color: '#EF4444',
    description: 'Sports, athletes, and competitions',
    questionCount: 0,
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '🎬',
    color: '#EC4899',
    description: 'Movies, music, TV shows, and celebrities',
    questionCount: 0,
  },
  {
    id: 'technology',
    name: 'Technology',
    icon: '💻',
    color: '#06B6D4',
    description: 'Computers, internet, and gadgets',
    questionCount: 0,
  },
  {
    id: 'math',
    name: 'Mathematics',
    icon: '🔢',
    color: '#84CC16',
    description: 'Numbers, equations, and problem solving',
    questionCount: 0,
  },
];

export function getRandomQuestions(
  packs: QuizPack[],
  count: number,
  categories: string[] = [],
  difficulty?: 'easy' | 'medium' | 'hard'
): Question[] {
  let availableQuestions: Question[] = [];
  
  // Collect questions from all packs
  packs.forEach(pack => {
    pack.questions.forEach(question => {
      const matchesCategory = categories.length === 0 || categories.includes(question.category);
      const matchesDifficulty = !difficulty || question.difficulty === difficulty;
      
      if (matchesCategory && matchesDifficulty) {
        availableQuestions.push(question);
      }
    });
  });
  
  // Shuffle and return the requested count
  const shuffled = availableQuestions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function calculateDifficulty(
  correctAnswers: number,
  totalQuestions: number,
  averageResponseTime: number
): 'easy' | 'medium' | 'hard' {
  if (totalQuestions < 5) {
    return 'easy'; // Start with easy questions
  }
  
  const accuracy = correctAnswers / totalQuestions;
  
  // Adaptive difficulty based on performance
  if (accuracy >= 0.8 && averageResponseTime <= 5) {
    return 'hard';
  } else if (accuracy >= 0.6 && averageResponseTime <= 8) {
    return 'medium';
  } else {
    return 'easy';
  }
}

export function validateQuizPack(pack: any): pack is QuizPack {
  if (!pack || typeof pack !== 'object') return false;
  
  const requiredFields = ['id', 'name', 'description', 'author', 'questions'];
  for (const field of requiredFields) {
    if (!(field in pack)) return false;
  }
  
  if (!Array.isArray(pack.questions)) return false;
  
  for (const question of pack.questions) {
    if (!validateQuestion(question)) return false;
  }
  
  return true;
}

export function validateQuestion(question: any): question is Question {
  if (!question || typeof question !== 'object') return false;
  
  const requiredFields = ['id', 'question', 'answers', 'correctAnswer', 'difficulty', 'category'];
  for (const field of requiredFields) {
    if (!(field in question)) return false;
  }
  
  if (!Array.isArray(question.answers) || question.answers.length < 2) return false;
  if (typeof question.correctAnswer !== 'number') return false;
  if (question.correctAnswer < 0 || question.correctAnswer >= question.answers.length) return false;
  
  const validDifficulties = ['easy', 'medium', 'hard'];
  if (!validDifficulties.includes(question.difficulty)) return false;
  
  return true;
}

export function createQuizPack(
  name: string,
  description: string,
  author: string,
  category: string,
  questions: Question[]
): QuizPack {
  // Calculate overall difficulty
  const difficultyCount = questions.reduce((acc, q) => {
    acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  let difficulty: 'easy' | 'medium' | 'hard' | 'mixed' = 'mixed';
  const total = questions.length;
  if (difficultyCount.easy === total) difficulty = 'easy';
  else if (difficultyCount.medium === total) difficulty = 'medium';
  else if (difficultyCount.hard === total) difficulty = 'hard';
  
  return {
    id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    description,
    author,
    createdAt: Date.now(),
    category,
    difficulty,
    questions,
    isCustom: true,
    tags: [category, difficulty],
    rating: 0,
    downloads: 0,
  };
}

export function exportQuizPack(pack: QuizPack): string {
  const exportData = {
    ...pack,
    exportedAt: Date.now(),
    version: '1.0',
  };
  
  return JSON.stringify(exportData, null, 2);
}

export function importQuizPack(data: string): QuizPack {
  try {
    const parsed = JSON.parse(data);
    
    if (!validateQuizPack(parsed)) {
      throw new Error('Invalid quiz pack format');
    }
    
    // Generate new ID for imported pack to avoid conflicts
    const importedPack: QuizPack = {
      ...parsed,
      id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      isCustom: true,
    };
    
    return importedPack;
  } catch (error) {
    throw new Error(`Failed to import quiz pack: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function generateQuestionId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function shuffleAnswers(question: Question): { question: Question; newCorrectIndex: number } {
  const answers = [...question.answers];
  const correctAnswer = answers[question.correctAnswer];
  
  // Fisher-Yates shuffle
  for (let i = answers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [answers[i], answers[j]] = [answers[j], answers[i]];
  }
  
  const newCorrectIndex = answers.findIndex(answer => answer === correctAnswer);
  
  return {
    question: { ...question, answers },
    newCorrectIndex,
  };
}

export function getCategoryFromQuestion(questionText: string): string {
  const keywords = {
    science: ['atom', 'molecule', 'DNA', 'chemical', 'physics', 'biology', 'chemistry', 'element'],
    history: ['year', 'century', 'war', 'ancient', 'empire', 'revolution', 'historical'],
    geography: ['country', 'capital', 'continent', 'ocean', 'mountain', 'river', 'city'],
    sports: ['team', 'player', 'championship', 'Olympic', 'football', 'basketball', 'soccer'],
    entertainment: ['movie', 'actor', 'song', 'album', 'TV', 'show', 'celebrity', 'film'],
    technology: ['computer', 'software', 'internet', 'website', 'programming', 'digital'],
    math: ['equation', 'number', 'calculate', 'solve', 'mathematics', 'formula'],
  };
  
  const lowerText = questionText.toLowerCase();
  
  for (const [category, keywordList] of Object.entries(keywords)) {
    if (keywordList.some(keyword => lowerText.includes(keyword))) {
      return category;
    }
  }
  
  return 'general';
}
