
import React, { useState } from 'react';
import { User } from '../types';
import { BrainCircuit, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

const Login: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    // Simulate auth
    onLogin({
      id: 'user_1',
      email,
      name: name || email.split('@')[0],
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 mb-2">
            <BrainCircuit size={40} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">VocabMaster</h1>
            <p className="text-slate-500 font-medium">Apprenez le français, un mot à la fois.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-0 space-y-5">
          {isSignup && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Nom complet</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Jean Dupont"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all transform active:scale-[0.98] mt-4 flex items-center justify-center gap-2 group"
          >
            {isSignup ? "CRÉER MON COMPTE" : "SE CONNECTER"}
            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="p-8 pt-0 text-center">
          <p className="text-slate-500 text-sm font-medium">
            {isSignup ? "Déjà un compte ?" : "Nouveau ici ?"} 
            <button 
              onClick={() => setIsSignup(!isSignup)} 
              className="ml-1 text-indigo-600 font-bold hover:underline"
            >
              {isSignup ? "Se connecter" : "S'inscrire gratuitement"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
