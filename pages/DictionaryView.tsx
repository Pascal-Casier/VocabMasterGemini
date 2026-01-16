
import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Word, Dictionary } from '../types';
import { StorageService } from '../services/storage';
import { aiHelper } from '../services/gemini';
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Trash2, 
  Edit2,
  Sparkles, 
  Star, 
  Info, 
  ExternalLink,
  ChevronDown,
  Loader2,
  AlertCircle
} from 'lucide-react';

const DictionaryView: React.FC<{ words: Word[]; dictionaries: Dictionary[]; onUpdate: () => void }> = ({ words, dictionaries, onUpdate }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [editingWord, setEditingWord] = useState<Word | null>(null);

  // Word Form State
  const [newFrench, setNewFrench] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [newNote, setNewNote] = useState('');

  const dictionary = dictionaries.find(d => d.id === id);
  const filteredWords = useMemo(() => {
    return words.filter(w => w.dictionaryId === id && (
      w.french.toLowerCase().includes(searchTerm.toLowerCase()) || 
      w.translation.toLowerCase().includes(searchTerm.toLowerCase())
    ));
  }, [words, id, searchTerm]);

  if (!dictionary) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Dictionnaire non trouvé.</p>
        <Link to="/dictionaries" className="text-indigo-600 font-bold">Retour aux dictionnaires</Link>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingWord(null);
    setNewFrench('');
    setNewTranslation('');
    setNewNote('');
    setIsModalOpen(true);
  };

  const openEditModal = (word: Word) => {
    setEditingWord(word);
    setNewFrench(word.french);
    setNewTranslation(word.translation);
    setNewNote(word.note || '');
    setIsModalOpen(true);
  };

  const handleSaveWord = () => {
    if (!newFrench.trim() || !newTranslation.trim()) return;
    
    // Toujours récupérer la source de vérité pour éviter d'écraser d'autres changements
    let allWords = StorageService.getWords(dictionary.userId);

    if (editingWord) {
      allWords = allWords.map(w => w.id === editingWord.id ? {
        ...w,
        french: newFrench,
        translation: newTranslation,
        note: newNote
      } : w);
    } else {
      const newWord: Word = {
        id: crypto.randomUUID(),
        dictionaryId: id!,
        french: newFrench,
        translation: newTranslation,
        note: newNote,
        masteryLevel: 1,
        correctCount: 0,
        attempts: 0
      };
      allWords = [...allWords, newWord];
    }

    StorageService.saveWords(allWords);
    setEditingWord(null);
    setIsModalOpen(false);
    onUpdate();
  };

  const handleAiDefinition = async () => {
    if (!newFrench.trim()) return;
    setIsAiLoading(true);
    const definition = await aiHelper.generateDefinition(newFrench);
    setNewTranslation(definition);
    setIsAiLoading(false);
  };

  const handleDeleteWord = (wordId: string) => {
    // Utilisation de window.confirm pour garantir l'appel global
    if (!window.confirm("Voulez-vous vraiment supprimer ce mot ? Cette action est irréversible.")) return;
    
    // On travaille directement sur la liste actuelle des mots (prop words) 
    // qui représente l'état synchronisé du parent.
    const updatedWords = words.filter(w => w.id !== wordId);
    
    // Sauvegarder la nouvelle liste dans le stockage local
    StorageService.saveWords(updatedWords);
    
    // Notifier le parent (App.tsx) pour mettre à jour l'état global et forcer le re-render
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Link to="/dictionaries" className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition-colors mb-2">
            <ArrowLeft size={16} />
            <span>Tous les dictionnaires</span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">{dictionary.name}</h1>
          <p className="text-slate-500 max-w-2xl">{dictionary.description}</p>
        </div>
        <div className="flex gap-3">
          <button 
             onClick={() => navigate('/quiz')}
             className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-100 transition-all active:scale-95"
          >
            S'entraîner
          </button>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            <Plus size={20} />
            Ajouter un mot
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Rechercher un mot..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Mot Français</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Traduction / Définition</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Maîtrise</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWords.length > 0 ? filteredWords.map(word => (
                <tr key={word.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-bold text-slate-900">{word.french}</span>
                    {word.note && (
                      <div className="text-[10px] bg-indigo-50 text-indigo-600 inline-block px-1.5 rounded ml-2 font-medium">NOTE</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-600 text-sm max-w-xs truncate" title={word.translation}>{word.translation}</div>
                    {word.note && <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 italic">{word.note}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map(lvl => (
                        <div 
                          key={lvl}
                          className={`w-4 h-1.5 rounded-full ${lvl <= word.masteryLevel ? getMasteryColor(word.masteryLevel) : 'bg-slate-100'}`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(word)}
                        className="text-slate-400 hover:text-indigo-600 transition-colors p-2.5 rounded-lg hover:bg-indigo-50"
                        title="Modifier"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteWord(word.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-2.5 rounded-lg hover:bg-red-50"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                    {searchTerm ? "Aucun mot ne correspond à votre recherche." : "Ce dictionnaire est vide. Ajoutez vos premiers mots !"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Word Modal (Add/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">
                {editingWord ? "Modifier le mot" : "Ajouter un mot"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mot en français</label>
                <div className="flex gap-2">
                  <input 
                    autoFocus
                    type="text" 
                    value={newFrench}
                    onChange={e => setNewFrench(e.target.value)}
                    placeholder="Ex: Éphémère"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                  {!editingWord && (
                    <button 
                      onClick={handleAiDefinition}
                      disabled={!newFrench.trim() || isAiLoading}
                      className="px-4 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 disabled:opacity-50 transition-all flex items-center gap-2 group"
                      title="Générer une définition par IA"
                    >
                      {isAiLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} className="group-hover:scale-110 transition-transform" />}
                      <span className="hidden sm:inline text-xs font-bold uppercase tracking-tight">IA</span>
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Traduction ou Définition</label>
                <textarea 
                  value={newTranslation}
                  onChange={e => setNewTranslation(e.target.value)}
                  placeholder="Ex: Qui ne dure qu'un jour..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Note personnelle (Optionnel)</label>
                <input 
                  type="text" 
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Ex: Synonyme de passager"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50 rounded-b-2xl flex gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-all"
              >
                Annuler
              </button>
              <button 
                onClick={handleSaveWord}
                disabled={!newFrench.trim() || !newTranslation.trim()}
                className="flex-1 px-4 py-3 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
              >
                {editingWord ? "Mettre à jour" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const getMasteryColor = (level: number) => {
  switch (level) {
    case 5: return 'bg-emerald-500';
    case 4: return 'bg-emerald-400';
    case 3: return 'bg-yellow-400';
    case 2: return 'bg-orange-400';
    default: return 'bg-red-400';
  }
};

export default DictionaryView;
