
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dictionary, Word } from '../types';
import { Play, Check, BookOpen, Layers, AlertCircle } from 'lucide-react';

const QuizSetup: React.FC<{ dictionaries: Dictionary[]; words: Word[] }> = ({ dictionaries, words }) => {
  const navigate = useNavigate();
  const [selectedDicts, setSelectedDicts] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(10);

  const toggleDictionary = (id: string) => {
    setSelectedDicts(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const availableWordsCount = words.filter(w => selectedDicts.includes(w.dictionaryId)).length;

  const startQuiz = () => {
    if (selectedDicts.length === 0 || availableWordsCount === 0) return;
    
    // On peut maintenant démarrer même avec 1 mot
    // L'UI du QuizPlay gérera les distracteurs manquants
    navigate('/quiz/play', { state: { dictionaryIds: selectedDicts, count: Math.min(questionCount, availableWordsCount) } });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4 animate-in fade-in duration-500">
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Prêt pour le Quiz ?</h1>
        <p className="text-slate-500 text-lg">Choisissez vos dictionnaires et lancez l'entraînement.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Step 1: Selection */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">1</div>
            <h2 className="text-xl font-bold text-slate-800">Sélectionnez les listes</h2>
          </div>
          
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            {dictionaries.length > 0 ? dictionaries.map(dict => {
              const wordCount = words.filter(w => w.dictionaryId === dict.id).length;
              const isSelected = selectedDicts.includes(dict.id);
              return (
                <button
                  key={dict.id}
                  onClick={() => toggleDictionary(dict.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                    isSelected ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' : 'border-slate-100 hover:border-slate-200 bg-slate-50/30'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500 group-hover:bg-slate-300'} transition-colors`}>
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <p className={`font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{dict.name}</p>
                      <p className="text-xs text-slate-500">{wordCount} mots</p>
                    </div>
                  </div>
                  {isSelected && <Check size={20} className="text-indigo-600" />}
                </button>
              );
            }) : (
              <p className="text-center py-8 text-slate-400 italic">Aucun dictionnaire disponible.</p>
            )}
          </div>
        </div>

        {/* Step 2: Params */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">2</div>
                <h2 className="text-xl font-bold text-slate-800">Paramètres</h2>
              </div>

              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-600">Nombre de questions</p>
                <div className="flex gap-2">
                  {[5, 10, 20, 50].map(n => (
                    <button
                      key={n}
                      onClick={() => setQuestionCount(n)}
                      className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
                        questionCount === n ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
          </div>

          <button
            onClick={startQuiz}
            disabled={selectedDicts.length === 0 || availableWordsCount === 0}
            className="w-full group relative overflow-hidden bg-indigo-600 text-white py-6 rounded-3xl font-black text-2xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed disabled:shadow-none"
          >
            <div className="flex items-center justify-center gap-3">
              <Play fill="currentColor" size={28} />
              C'EST PARTI !
            </div>
            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-10 group-hover:animate-shine" />
          </button>
          
          <div className="text-center space-y-1">
            <p className="text-slate-400 text-sm">
              Total de mots disponibles : <span className="font-bold text-slate-600">{availableWordsCount}</span>
            </p>
            {selectedDicts.length > 0 && availableWordsCount === 0 && (
              <p className="text-rose-500 text-xs font-bold flex items-center justify-center gap-1">
                <AlertCircle size={14} />
                Dictionnaire sélectionné vide
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizSetup;
