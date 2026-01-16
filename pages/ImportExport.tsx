
import React, { useState } from 'react';
import { User, Dictionary, Word } from '../types';
import { StorageService } from '../services/storage';
import { Upload, Download, AlertCircle, FileText, Check, Database } from 'lucide-react';

const ImportExport: React.FC<{ user: User; dictionaries: Dictionary[]; onUpdate: () => void }> = ({ user, dictionaries, onUpdate }) => {
  const [importText, setImportText] = useState('');
  const [selectedDictId, setSelectedDictId] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleExport = () => {
    const allWords = StorageService.getWords(user.id);
    const data = allWords.map(w => ({
      french: w.french,
      translation: w.translation,
      mastery: w.masteryLevel,
      note: w.note || ''
    }));
    
    const csvContent = "data:text/csv;charset=utf-8," + 
      "french,translation,mastery,note\n" + 
      data.map(e => `"${e.french}","${e.translation}",${e.mastery},"${e.note}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vocab_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = () => {
    if (!importText.trim() || !selectedDictId) {
      alert("Veuillez sélectionner un dictionnaire et entrer du texte.");
      return;
    }

    const lines = importText.split('\n').filter(l => l.includes(','));
    const newWords: Word[] = lines.map(line => {
      const [french, translation, note] = line.split(',').map(s => s.trim());
      return {
        id: crypto.randomUUID(),
        dictionaryId: selectedDictId,
        french,
        translation,
        note: note || '',
        masteryLevel: 1,
        correctCount: 0,
        attempts: 0
      };
    });

    if (newWords.length === 0) {
      alert("Format invalide. Utilisez: mot, traduction, note (optionnel)");
      return;
    }

    const existingWords = StorageService.getWords(user.id);
    StorageService.saveWords([...existingWords, ...newWords]);
    setImportText('');
    setSuccessMsg(`${newWords.length} mots importés avec succès !`);
    onUpdate();
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Import / Export</h1>
        <p className="text-slate-500">Transférez vos données facilement.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Export Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Download size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Exporter mes données</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Téléchargez l'intégralité de votre vocabulaire au format CSV pour l'utiliser dans Excel ou Google Sheets.
            </p>
          </div>
          <button 
            onClick={handleExport}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
          >
            <FileText size={20} />
            Télécharger CSV
          </button>
        </div>

        {/* Import Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Upload size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Importer des mots</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Collez vos listes de mots. Format : <code className="bg-slate-100 px-1 rounded">mot, traduction, note</code>
            </p>
          </div>
          
          <div className="space-y-4">
             <select 
              value={selectedDictId}
              onChange={e => setSelectedDictId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="">Sélectionner un dictionnaire</option>
              {dictionaries.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <textarea 
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder="Ex: Bonjour, Hello, Note..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none font-mono"
            />

            <button 
              onClick={handleImport}
              disabled={!selectedDictId || !importText.trim()}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              Lancer l'importation
            </button>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-700 animate-in fade-in slide-in-from-bottom">
          <Check className="flex-shrink-0" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex gap-4">
        <AlertCircle className="text-amber-500 flex-shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-amber-800 mb-1">Aide pour l'import</h4>
          <p className="text-sm text-amber-700 leading-relaxed">
            Pour importer depuis Excel, enregistrez votre fichier en format CSV, puis copiez-collez le contenu ici.
            Assurez-vous qu'il y a une virgule entre le mot et sa traduction.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportExport;
