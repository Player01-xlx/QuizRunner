import React, { useEffect, useState } from 'react';
import { Html } from '@react-three/drei';
import { useQuizStore } from '../../lib/stores/useQuizStore';
import { useGameStore } from '../../lib/stores/useGameStore';
import { useSaveStore } from '../../lib/stores/useSaveStore';

export default function QuizSystem() {
  const quizStore = useQuizStore();
  const gameStore = useGameStore();
  const { updateStats, addCoins, addGems } = useSaveStore();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Handle quiz answer selection
  const handleAnswerSelect = (answerIndex: number) => {
    if (quizStore.isAnswered) return;
    
    setSelectedAnswer(answerIndex);
    quizStore.answerQuestion(answerIndex);
    
    // Apply game effects based on answer
    const isCorrect = answerIndex === quizStore.currentQuestion?.correctAnswer;
    
    if (isCorrect) {
      // Correct answer rewards
      gameStore.updateStreak(gameStore.streak + 1);
      gameStore.updateScore(100 + (gameStore.streak * 10)); // Streak bonus
      gameStore.collectCoin(5); // Bonus coins for correct answers
      
      // Speed boost for correct answers
      const currentSpeed = gameStore.speed;
      gameStore.updateSpeed(Math.min(currentSpeed + 0.5, 15));
      
      // Chance for gem reward on high streaks
      if (gameStore.streak > 0 && gameStore.streak % 5 === 0) {
        gameStore.collectGem(1);
        addGems(1);
      }
      
      addCoins(5);
    } else {
      // Wrong answer penalties
      gameStore.updateStreak(0);
      gameStore.updateSpeed(Math.max(gameStore.speed - 0.3, 3)); // Slight slowdown
    }
    
    // Update player statistics
    updateStats({
      totalQuestions: (quizStore.totalQuestions || 0) + 1,
      correctAnswers: quizStore.correctAnswers + (isCorrect ? 1 : 0),
    });
  };

  // Reset selected answer when new question starts
  useEffect(() => {
    if (quizStore.currentQuestion && !quizStore.isAnswered) {
      setSelectedAnswer(null);
    }
  }, [quizStore.currentQuestion, quizStore.isAnswered]);

  if (!quizStore.isQuizActive || !quizStore.currentQuestion) {
    return null;
  }

  const { currentQuestion, timeRemaining, isAnswered, isCorrect } = quizStore;

  return (
    <Html
      center
      position={[0, 0, -5]} // Position in front of player
      transform
      occlude
      style={{ pointerEvents: 'auto' }}
    >
      <div className="quiz-container bg-black/80 backdrop-blur-md rounded-2xl p-6 max-w-lg mx-auto text-white">
        {/* Question Header */}
        <div className="text-center mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-blue-300">
              {currentQuestion.category.toUpperCase()}
            </span>
            <span className="text-sm font-semibold text-yellow-300">
              {currentQuestion.difficulty.toUpperCase()}
            </span>
          </div>
          
          {/* Timer */}
          <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
            <div 
              className="bg-gradient-to-r from-green-400 to-yellow-400 h-2 rounded-full transition-all duration-100"
              style={{ 
                width: `${(timeRemaining / (currentQuestion.timeLimit || 10)) * 100}%` 
              }}
            />
          </div>
          
          <div className="text-lg font-bold text-center">
            ⏱️ {Math.ceil(timeRemaining)}s
          </div>
        </div>

        {/* Question */}
        <div className="text-xl font-bold text-center mb-6 text-white">
          {currentQuestion.question}
        </div>

        {/* Answer Choices */}
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.answers.map((answer, index) => {
            let buttonClass = "quiz-choice w-full p-4 rounded-xl font-semibold text-base transition-all duration-150 ";
            
            if (isAnswered) {
              if (index === currentQuestion.correctAnswer) {
                buttonClass += "correct ";
              } else if (index === selectedAnswer && !isCorrect) {
                buttonClass += "incorrect ";
              } else {
                buttonClass += "opacity-50 ";
              }
            } else {
              buttonClass += "hover:scale-105 cursor-pointer ";
            }

            return (
              <button
                key={index}
                className={buttonClass}
                onClick={() => handleAnswerSelect(index)}
                disabled={isAnswered}
              >
                <span className="font-bold mr-2">
                  {String.fromCharCode(65 + index)}.
                </span>
                {answer}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {isAnswered && quizStore.showExplanation && currentQuestion.explanation && (
          <div className="mt-4 p-3 bg-blue-900/50 rounded-lg">
            <div className="text-sm font-semibold text-blue-300 mb-1">
              💡 Explanation:
            </div>
            <div className="text-sm text-blue-100">
              {currentQuestion.explanation}
            </div>
          </div>
        )}

        {/* Result Feedback */}
        {isAnswered && (
          <div className="mt-4 text-center">
            {isCorrect ? (
              <div className="text-green-400 font-bold text-lg">
                ✅ Correct! +100 points
                {gameStore.streak > 1 && (
                  <div className="text-sm text-yellow-300">
                    🔥 {gameStore.streak} streak bonus!
                  </div>
                )}
              </div>
            ) : (
              <div className="text-red-400 font-bold text-lg">
                ❌ Incorrect
                <div className="text-sm text-gray-300">
                  Correct answer: {String.fromCharCode(65 + currentQuestion.correctAnswer)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Streak Display */}
        {gameStore.streak > 0 && (
          <div className="mt-3 text-center">
            <div className="inline-flex items-center bg-orange-500/20 px-3 py-1 rounded-full">
              <span className="text-orange-300 font-bold">
                🔥 {gameStore.streak} streak
              </span>
            </div>
          </div>
        )}
      </div>
    </Html>
  );
}
