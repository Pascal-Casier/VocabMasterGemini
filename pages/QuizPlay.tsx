
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Word, QuizQuestion, User } from '../types';
import { StorageService } from '../services/storage';
import { Trophy, Timer, X, Check, ArrowRight, Brain, AlertCircle } from 'lucide-react';

const QuizPlay: React.FC<{ user: User; words: Word[]; onUpdate: () => void }> = ({ user, words, onUpdate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { dictionaryIds: string[]; count: number } | null;

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialisation unique du quiz au montage du composant
  useEffect(() => {
    if (!state || !state.dictionaryIds || words.length === 0 || isInitialized) return;

    const { dictionaryIds, count } = state;
    const pool = words.filter(w => dictionaryIds.includes(w.dictionaryId));
    
    if (pool.length === 0) {
      setIsInitialized(true);
      return;
    }

    // Mélanger le pool et prendre le nombre de questions demandé
    const selectedWords = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    
    const generatedQuestions = selectedWords.map(word => {
      // Pour les distracteurs, on prend n'importe quel autre mot de la base globale
      const possibleDistractors = words
        .filter(w => w.translation.toLowerCase() !== word.translation.toLowerCase())
        .map(w => w.translation);
      
      const uniqueDistractors = Array.from(new Set(possibleDistractors));
      
      const distractors = uniqueDistractors
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      
      // Sécurité si peu de mots dans la base
      const fallbacks = ["Inconnu", "Autre option", "Non défini", "Mystère"];
      while (distractors.length < 3) {
        const fallback = fallbacks[distractors.length] || `Option ${distractors.length + 1}`;
        distractors.push(fallback);
      }

      const options = [word.translation, ...distractors].sort(() => Math.random() - 0.5);
      
      return {
        wordId: word.id,
        question: word.french,
        correctAnswer: word.translation,
        options
      };
    });

    setQuestions(generatedQuestions);
    setIsInitialized(true);
  }, [state, words, isInitialized]);

  if (!state || !state.dictionaryIds) {
    return <Navigate to="/quiz" replace />;
  }

  if (isInitialized && questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertCircle size={48} className="text-amber-500" />
        <h2 className="text-xl font-bold">Impossible de générer le quiz</h2>
        <p className="text-slate-500">Aucun mot n'a été trouvé dans la sélection.</p>
        <button onClick={() => navigate('/quiz')} className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold">Retour</button>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Préparation de votre session...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  const handleAnswer = (answer: string) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(answer);
    const correct = answer === currentQuestion.correctAnswer;
    setIsCorrect(correct);
    if (correct) setScore(prev => prev + 1);

    const allWords = StorageService.getWords(user.id);
    const updatedWords = allWords.map(w => {
      if (w.id === currentQuestion.wordId) {
        const newAttempts = w.attempts + 1;
        const newCorrect = correct ? w.correctCount + 1 : w.correctCount;
        const newLvl = Math.min(5, Math.floor(newCorrect / 2) + 1);
        
        return {
          ...w,
          attempts: newAttempts,
          correctCount: newCorrect,
          masteryLevel: newLvl,
          lastTestedAt: Date.now()
        };
      }
      return w;
    });

    StorageService.saveWords(updatedWords);
    onUpdate();
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
    } else {
      setQuizFinished(true);
    }
  };

  if (quizFinished) {
    return (
      <div className="max-w-xl mx-auto py-10 animate-in zoom-in duration-300">
        <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-xl text-center space-y-8">
          <div className="w-24 h-24 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-yellow-50">
            <Trophy size={48} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-slate-900 mb-2">Quiz Terminé !</h2>
            <p className="text-slate-500 text-lg">Bravo pour votre session de révision.</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-50 p-6 rounded-2xl">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Score</p>
               <p className="text-3xl font-black text-indigo-600">{score} / {questions.length}</p>
             </div>
             <div className="bg-slate-50 p-6 rounded-2xl">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Précision</p>
               <p className="text-3xl font-black text-indigo-600">{questions.length > 0 ? Math.round((score/questions.length)*100) : 0}%</p>
             </div>
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={() => navigate('/quiz')}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
            >
              Nouveau Quiz
            </button>
            <button 
              onClick={() => navigate('/')}
              className="w-full bg-slate-100 text-slate-700 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              Retour au Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const COLORS = ['bg-rose-500', 'bg-blue-500', 'bg-amber-500', 'bg-emerald-500'];

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col space-y-8 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => confirm("Quitter le quiz ?") && navigate('/quiz')} 
            className="p-2 text-slate-400 hover:text-slate-900 transition-colors"
          >
            <X size={24} />
          </button>
          <div className="h-4 bg-slate-200 w-32 md:w-64 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-500" 
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>
          <span className="text-xs md:text-sm font-bold text-slate-500 whitespace-nowrap">{currentIdx + 1} / {questions.length}</span>
        </div>
        <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm">
          <Timer size={16} />
          <span>Question {currentIdx + 1}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-12">
        <div className="text-center space-y-6 animate-in slide-in-from-top duration-500">
           <Brain size={48} className="mx-auto text-indigo-200" />
           <h2 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight">
             {currentQuestion?.question}
           </h2>
           <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs md:text-sm">Quelle est la traduction ?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          {currentQuestion?.options.map((opt, i) => {
            const isSelected = selectedAnswer === opt;
            const isThisCorrect = opt === currentQuestion.correctAnswer;
            
            let statusClasses = COLORS[i % COLORS.length];
            if (selectedAnswer !== null) {
              if (isThisCorrect) statusClasses = 'bg-emerald-500 shadow-lg shadow-emerald-200 scale-105 z-10';
              else if (isSelected) statusClasses = 'bg-rose-500 opacity-50 grayscale scale-95';
              else statusClasses = 'bg-slate-200 text-slate-400 opacity-30';
            }

            return (
              <button
                key={`${currentIdx}-${opt}`}
                onClick={() => handleAnswer(opt)}
                disabled={selectedAnswer !== null}
                className={`${statusClasses} text-white p-6 md:p-8 rounded-2xl md:rounded-3xl text-lg md:text-2xl font-black shadow-lg transition-all transform flex items-center justify-between min-h-[100px] md:min-h-[120px] active:scale-95`}
              >
                <span className="flex-1 text-center">{opt}</span>
                {selectedAnswer !== null && isThisCorrect && <Check size={24} className="md:size-32 animate-bounce" />}
                {selectedAnswer !== null && isSelected && !isThisCorrect && <X size={24} className="md:size-32" />}
              </button>
            );
          })}
        </div>
      </div>

      {selectedAnswer !== null && (
        <div className="fixed bottom-0 left-0 right-0 md:relative bg-white md:bg-transparent border-t md:border-t-0 p-6 md:p-0 animate-in slide-in-from-bottom duration-300 z-20">
           <div className={`p-4 rounded-2xl mb-4 flex items-center gap-3 ${isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
             {isCorrect ? <Check size={20} /> : <X size={20} />}
             <span className="font-bold text-sm md:text-base">{isCorrect ? "Excellent !" : `Oups... La réponse était : ${currentQuestion.correctAnswer}`}</span>
           </div>
           <button 
             onClick={handleNext}
             className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-2xl md:rounded-3xl font-black text-lg md:text-xl flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl active:scale-95"
           >
             {currentIdx + 1 === questions.length ? "VOIR LE SCORE" : "CONTINUER"}
             <ArrowRight size={20} />
           </button>
        </div>
      )}
    </div>
  );
};

export default QuizPlay;
