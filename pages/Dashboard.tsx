
import React from 'react';
import { Word, Dictionary } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, BookOpen, Star, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC<{ words: Word[]; dictionaries: Dictionary[] }> = ({ words, dictionaries }) => {
  const stats = {
    total: words.length,
    mastered: words.filter(w => w.masteryLevel === 5).length,
    learning: words.filter(w => w.masteryLevel > 1 && w.masteryLevel < 5).length,
    new: words.filter(w => w.masteryLevel === 1).length,
  };

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];
  const pieData = [
    { name: 'Maîtrisés', value: stats.mastered },
    { name: 'En cours', value: stats.learning },
    { name: 'À apprendre', value: stats.new },
  ].filter(d => d.value > 0);

  const levelData = [1, 2, 3, 4, 5].map(lvl => ({
    niveau: `Niv ${lvl}`,
    nombre: words.filter(w => w.masteryLevel === lvl).length
  }));

  const recentWords = [...words].sort((a, b) => (b.lastTestedAt || 0) - (a.lastTestedAt || 0)).slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Bonjour !</h1>
        <p className="text-slate-500 mt-1">Voici un aperçu de votre progression linguistique.</p>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<BookOpen className="text-blue-600" />} label="Total Mots" value={stats.total} color="bg-blue-50" />
        <StatCard icon={<Star className="text-yellow-500" />} label="Maîtrisés (Niv 5)" value={stats.mastered} color="bg-yellow-50" />
        <StatCard icon={<Zap className="text-orange-500" />} label="En Apprentissage" value={stats.learning} color="bg-orange-50" />
        <StatCard icon={<TrendingUp className="text-green-600" />} label="Dictionnaires" value={dictionaries.length} color="bg-green-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Répartition par Niveau</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={levelData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="niveau" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="nombre" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-6">État d'avancement</h2>
          <div className="flex-1 flex flex-col md:flex-row items-center justify-around">
            <div className="h-48 w-48">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-300 italic text-sm">Pas de données</div>
              )}
            </div>
            <div className="space-y-3 mt-4 md:mt-0">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-sm font-medium text-slate-600">{d.name} : {d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent words */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Mots récemment révisés</h2>
            <Link to="/quiz" className="text-indigo-600 text-sm font-semibold hover:underline">S'entraîner maintenant →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentWords.length > 0 ? recentWords.map(word => (
              <div key={word.id} className="p-4 hover:bg-slate-50 flex items-center justify-between transition-colors">
                <div>
                  <p className="font-bold text-slate-900">{word.french}</p>
                  <p className="text-sm text-slate-500">{word.translation}</p>
                </div>
                <div className="flex items-center gap-3">
                   <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map(lvl => (
                      <Star 
                        key={lvl} 
                        size={12} 
                        className={lvl <= word.masteryLevel ? "fill-yellow-400 text-yellow-400" : "text-slate-200"} 
                      />
                    ))}
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-400 italic">Aucun mot révisé récemment.</div>
            )}
          </div>
        </div>

        {/* Action card */}
        <div className="bg-indigo-600 rounded-2xl p-8 text-white flex flex-col justify-between shadow-lg shadow-indigo-200">
          <div>
            <h2 className="text-2xl font-bold mb-2">Prêt pour un défi ?</h2>
            <p className="text-indigo-100 opacity-90">Testez vos connaissances et augmentez votre niveau de maîtrise dès maintenant.</p>
          </div>
          <Link 
            to="/quiz" 
            className="mt-6 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold text-center hover:bg-indigo-50 transition-colors shadow-md"
          >
            Lancer un Quiz
          </Link>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({ icon, label, value, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
