
import React, { useState } from 'react';
import { User, Dictionary } from '../types';
import { StorageService } from '../services/storage';
import { Plus, Search, Trash2, ChevronRight, Book } from 'lucide-react';
import { Link } from 'react-router-dom';

const DictionaryList: React.FC<{ user: User; dictionaries: Dictionary[]; onUpdate: () => void }> = ({ user, dictionaries, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDictName, setNewDictName] = useState('');
  const [newDictDesc, setNewDictDesc] = useState('');

  const handleCreate = () => {
    if (!newDictName.trim()) return;
    const newDict: Dictionary = {
      id: crypto.randomUUID(),
      name: newDictName,
      description: newDictDesc,
      userId: user.id,
      createdAt: Date.now(),
    };
    
    const allDicts = [...StorageService.getDictionaries(user.id), newDict];
    StorageService.saveDictionaries(allDicts);
    setNewDictName('');
    setNewDictDesc('');
    setIsModalOpen(false);
    onUpdate();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("Voulez-vous vraiment supprimer ce dictionnaire et tous ses mots ?")) return;
    
    // 1. Supprimer le dictionnaire
    const currentDicts = StorageService.getDictionaries(user.id);
    const updatedDicts = currentDicts.filter(d => d.id !== id);
    StorageService.saveDictionaries(updatedDicts);
    
    // 2. Nettoyer les mots rattachés à ce dictionnaire
    const currentWords = StorageService.getWords(user.id);
    const updatedWords = currentWords.filter(w => w.dictionaryId !== id);
    StorageService.saveWords(updatedWords);
    
    // 3. Rafraîchir l'application
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Mes Dictionnaires</h1>
          <p className="text-slate-500">Gérez vos catégories de vocabulaire.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
        >
          <Plus size={20} />
          Nouveau
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {dictionaries.length > 0 ? dictionaries.map(dict => (
          <Link 
            key={dict.id} 
            to={`/dictionary/${dict.id}`}
            className="group bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all hover:border-indigo-100"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Book size={24} />
              </div>
              <button 
                onClick={(e) => handleDelete(dict.id, e)}
                className="text-slate-300 hover:text-red-500 transition-colors p-2"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{dict.name}</h3>
            <p className="text-slate-500 text-sm line-clamp-2 min-h-[40px]">{dict.description || "Pas de description."}</p>
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-50">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Voir les mots</span>
              <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-600 transform group-hover:translate-x-1 transition-all" />
            </div>
          </Link>
        )) : (
          <div className="col-span-full py-12 text-center bg-white border-2 border-dashed border-slate-200 rounded-2xl">
            <Book size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400">Vous n'avez pas encore de dictionnaire.</p>
            <button onClick={() => setIsModalOpen(true)} className="mt-4 text-indigo-600 font-bold hover:underline">Créer votre premier dictionnaire</button>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Nouveau Dictionnaire</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom du dictionnaire</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newDictName}
                  onChange={e => setNewDictName(e.target.value)}
                  placeholder="Ex: Voyage en France, Business..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optionnel)</label>
                <textarea 
                  value={newDictDesc}
                  onChange={e => setNewDictDesc(e.target.value)}
                  placeholder="De quoi parle ce dictionnaire ?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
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
                onClick={handleCreate}
                className="flex-1 px-4 py-3 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-md active:scale-95"
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DictionaryList;
