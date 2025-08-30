import React, { useState, useEffect } from 'react';
import { useQuizStore } from '../../lib/stores/useQuizStore';
import { Question, QuizPack } from '../../types/quiz';
import { createQuizPack, generateQuestionId, validateQuestion } from '../../lib/quizLogic';
import { saveQuizPack, exportQuizPackToFile, importQuizPackFromFile } from '../../lib/saveSystem';

interface QuizBuilderProps {
  onClose: () => void;
}

export default function QuizBuilder({ onClose }: QuizBuilderProps) {
  const { availablePacks, addCustomPack, removeCustomPack } = useQuizStore();
  const [currentView, setCurrentView] = useState<'library' | 'create' | 'edit'>('library');
  const [editingPack, setEditingPack] = useState<QuizPack | null>(null);
  
  // Pack creation state
  const [packName, setPackName] = useState('');
  const [packDescription, setPackDescription] = useState('');
  const [packAuthor, setPackAuthor] = useState('Player');
  const [packCategory, setPackCategory] = useState('general');
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // Question editing state
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionText, setQuestionText] = useState('');
  const [answers, setAnswers] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [questionDifficulty, setQuestionDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [questionCategory, setQuestionCategory] = useState('general');
  const [questionExplanation, setQuestionExplanation] = useState('');

  const categories = [
    'general', 'science', 'history', 'geography', 'sports', 
    'entertainment', 'technology', 'math', 'art', 'literature'
  ];

  useEffect(() => {
    if (editingPack) {
      setPackName(editingPack.name);
      setPackDescription(editingPack.description);
      setPackAuthor(editingPack.author);
      setPackCategory(editingPack.category);
      setQuestions(editingPack.questions);
    }
  }, [editingPack]);

  const resetQuestionForm = () => {
    setEditingQuestion(null);
    setQuestionText('');
    setAnswers(['', '', '', '']);
    setCorrectAnswer(0);
    setQuestionDifficulty('easy');
    setQuestionCategory('general');
    setQuestionExplanation('');
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionText(question.question);
    setAnswers([...question.answers]);
    setCorrectAnswer(question.correctAnswer);
    setQuestionDifficulty(question.difficulty);
    setQuestionCategory(question.category);
    setQuestionExplanation(question.explanation || '');
  };

  const handleSaveQuestion = () => {
    if (!questionText.trim() || answers.some(a => !a.trim())) {
      alert('Please fill in all question and answer fields');
      return;
    }

    const newQuestion: Question = {
      id: editingQuestion?.id || generateQuestionId(),
      question: questionText.trim(),
      answers: answers.map(a => a.trim()),
      correctAnswer,
      difficulty: questionDifficulty,
      category: questionCategory,
      explanation: questionExplanation.trim() || undefined,
    };

    if (!validateQuestion(newQuestion)) {
      alert('Invalid question format');
      return;
    }

    if (editingQuestion) {
      setQuestions(questions.map(q => q.id === editingQuestion.id ? newQuestion : q));
    } else {
      setQuestions([...questions, newQuestion]);
    }

    resetQuestionForm();
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      setQuestions(questions.filter(q => q.id !== questionId));
    }
  };

  const handleSavePack = async () => {
    if (!packName.trim() || !packDescription.trim() || questions.length === 0) {
      alert('Please fill in pack details and add at least one question');
      return;
    }

    const pack = createQuizPack(
      packName.trim(),
      packDescription.trim(),
      packAuthor.trim(),
      packCategory,
      questions
    );

    try {
      await saveQuizPack(pack);
      addCustomPack(pack);
      alert('Quiz pack saved successfully!');
      setCurrentView('library');
      
      // Reset form
      setPackName('');
      setPackDescription('');
      setPackAuthor('Player');
      setPackCategory('general');
      setQuestions([]);
      setEditingPack(null);
    } catch (error) {
      alert('Failed to save quiz pack');
    }
  };

  const handleDeletePack = async (packId: string) => {
    if (confirm('Are you sure you want to delete this quiz pack?')) {
      try {
        removeCustomPack(packId);
        alert('Quiz pack deleted successfully!');
      } catch (error) {
        alert('Failed to delete quiz pack');
      }
    }
  };

  const handleExportPack = (pack: QuizPack) => {
    try {
      exportQuizPackToFile(pack);
    } catch (error) {
      alert('Failed to export quiz pack');
    }
  };

  const handleImportPack = async () => {
    try {
      const pack = await importQuizPackFromFile();
      await saveQuizPack(pack);
      addCustomPack(pack);
      alert('Quiz pack imported successfully!');
    } catch (error) {
      alert('Failed to import quiz pack: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  if (currentView === 'library') {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/20">
          <button 
            className="p-2 bg-black/30 rounded-lg text-white"
            onClick={onClose}
          >
            ← Back
          </button>
          
          <h1 className="text-2xl font-fredoka-one text-white">📝 Quiz Library</h1>
          
          <div className="flex gap-2">
            <button 
              className="subway-button secondary text-sm"
              onClick={handleImportPack}
            >
              📁 Import
            </button>
            <button 
              className="subway-button text-sm"
              onClick={() => setCurrentView('create')}
            >
              ➕ Create
            </button>
          </div>
        </div>

        {/* Quiz Packs List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            {availablePacks.map(pack => (
              <div key={pack.id} className="bg-white/10 rounded-xl p-4 text-white">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{pack.name}</h3>
                    <p className="text-sm opacity-80">{pack.description}</p>
                    <div className="flex gap-4 text-xs mt-2 opacity-70">
                      <span>By {pack.author}</span>
                      <span>{pack.questions.length} questions</span>
                      <span className="capitalize">{pack.difficulty}</span>
                      <span className="capitalize">{pack.category}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {pack.isCustom && (
                      <>
                        <button 
                          className="p-2 bg-blue-600 rounded text-xs"
                          onClick={() => {
                            setEditingPack(pack);
                            setCurrentView('edit');
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          className="p-2 bg-green-600 rounded text-xs"
                          onClick={() => handleExportPack(pack)}
                        >
                          📤 Export
                        </button>
                        <button 
                          className="p-2 bg-red-600 rounded text-xs"
                          onClick={() => handleDeletePack(pack.id)}
                        >
                          🗑️ Delete
                        </button>
                      </>
                    )}
                    {!pack.isCustom && (
                      <span className="px-3 py-1 bg-yellow-600 rounded text-xs">Built-in</span>
                    )}
                  </div>
                </div>
                
                {/* Sample questions preview */}
                {pack.questions.slice(0, 2).map(question => (
                  <div key={question.id} className="bg-black/20 rounded p-2 mb-2 text-sm">
                    <div className="font-semibold">{question.question}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {question.answers.join(' • ')}
                    </div>
                  </div>
                ))}
                
                {pack.questions.length > 2 && (
                  <div className="text-xs opacity-70 text-center">
                    +{pack.questions.length - 2} more questions
                  </div>
                )}
              </div>
            ))}
            
            {availablePacks.length === 0 && (
              <div className="text-center text-white/80 py-12">
                <div className="text-4xl mb-4">📚</div>
                <div>No quiz packs available</div>
                <div className="text-sm mt-2">Create your first quiz pack or import one!</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/20">
        <button 
          className="p-2 bg-black/30 rounded-lg text-white"
          onClick={() => {
            setCurrentView('library');
            setEditingPack(null);
            resetQuestionForm();
          }}
        >
          ← Back to Library
        </button>
        
        <h1 className="text-2xl font-fredoka-one text-white">
          {currentView === 'create' ? '📝 Create Quiz Pack' : '✏️ Edit Quiz Pack'}
        </h1>
        
        <button 
          className="subway-button text-sm"
          onClick={handleSavePack}
        >
          💾 Save Pack
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Pack Details */}
          <div className="bg-white/10 rounded-xl p-4 text-white">
            <h3 className="font-bold text-lg mb-4">📋 Pack Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Pack Name</label>
                <input
                  type="text"
                  value={packName}
                  onChange={(e) => setPackName(e.target.value)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  placeholder="Enter pack name..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Description</label>
                <textarea
                  value={packDescription}
                  onChange={(e) => setPackDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  placeholder="Describe your quiz pack..."
                  rows={2}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Author</label>
                  <input
                    type="text"
                    value={packAuthor}
                    onChange={(e) => setPackAuthor(e.target.value)}
                    className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select
                    value={packCategory}
                    onChange={(e) => setPackCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat} className="bg-gray-800">
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Question Editor */}
          <div className="bg-white/10 rounded-xl p-4 text-white">
            <h3 className="font-bold text-lg mb-4">
              {editingQuestion ? '✏️ Edit Question' : '➕ Add New Question'}
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Question</label>
                <textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  placeholder="Enter your question..."
                  rows={2}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Answers</label>
                {answers.map((answer, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={correctAnswer === index}
                      onChange={() => setCorrectAnswer(index)}
                      className="mt-3"
                    />
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) => {
                        const newAnswers = [...answers];
                        newAnswers[index] = e.target.value;
                        setAnswers(newAnswers);
                      }}
                      className="flex-1 px-3 py-2 bg-black/30 rounded-lg text-white"
                      placeholder={`Answer ${String.fromCharCode(65 + index)}...`}
                    />
                  </div>
                ))}
                <div className="text-xs opacity-70 mt-1">
                  Select the radio button next to the correct answer
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Difficulty</label>
                  <select
                    value={questionDifficulty}
                    onChange={(e) => setQuestionDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  >
                    <option value="easy" className="bg-gray-800">Easy</option>
                    <option value="medium" className="bg-gray-800">Medium</option>
                    <option value="hard" className="bg-gray-800">Hard</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select
                    value={questionCategory}
                    onChange={(e) => setQuestionCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat} className="bg-gray-800">
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Explanation (Optional)</label>
                <textarea
                  value={questionExplanation}
                  onChange={(e) => setQuestionExplanation(e.target.value)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  placeholder="Explain why this is the correct answer..."
                  rows={2}
                />
              </div>
              
              <div className="flex gap-2">
                <button 
                  className="subway-button flex-1"
                  onClick={handleSaveQuestion}
                >
                  {editingQuestion ? '💾 Update Question' : '➕ Add Question'}
                </button>
                {editingQuestion && (
                  <button 
                    className="subway-button secondary"
                    onClick={resetQuestionForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Questions List */}
          <div className="bg-white/10 rounded-xl p-4 text-white">
            <h3 className="font-bold text-lg mb-4">
              📝 Questions ({questions.length})
            </h3>
            
            {questions.length === 0 ? (
              <div className="text-center text-white/60 py-8">
                <div className="text-4xl mb-2">❓</div>
                <div>No questions added yet</div>
                <div className="text-sm">Add your first question above!</div>
              </div>
            ) : (
              <div className="space-y-3">
                {questions.map((question, index) => (
                  <div key={question.id} className="bg-black/20 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold">#{index + 1}</span>
                      <div className="flex gap-2">
                        <button 
                          className="px-2 py-1 bg-blue-600 rounded text-xs"
                          onClick={() => handleEditQuestion(question)}
                        >
                          Edit
                        </button>
                        <button 
                          className="px-2 py-1 bg-red-600 rounded text-xs"
                          onClick={() => handleDeleteQuestion(question.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    
                    <div className="mb-2">{question.question}</div>
                    
                    <div className="grid grid-cols-2 gap-1 text-sm mb-2">
                      {question.answers.map((answer, answerIndex) => (
                        <div 
                          key={answerIndex} 
                          className={`p-1 rounded ${
                            answerIndex === question.correctAnswer 
                              ? 'bg-green-600/30 text-green-200' 
                              : 'bg-black/20'
                          }`}
                        >
                          {String.fromCharCode(65 + answerIndex)}. {answer}
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex gap-4 text-xs opacity-70">
                      <span className="capitalize">{question.difficulty}</span>
                      <span className="capitalize">{question.category}</span>
                      {question.explanation && <span>Has explanation</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
