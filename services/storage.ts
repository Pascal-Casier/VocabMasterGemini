
import { User, Dictionary, Word } from '../types';

const STORAGE_KEYS = {
  USER: 'vocab_user',
  DICTIONARIES: 'vocab_dictionaries',
  WORDS: 'vocab_words',
};

export const StorageService = {
  getUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  setUser: (user: User | null) => {
    if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.USER);
  },

  getDictionaries: (userId: string): Dictionary[] => {
    const data = localStorage.getItem(STORAGE_KEYS.DICTIONARIES);
    const all: Dictionary[] = data ? JSON.parse(data) : [];
    return all.filter(d => d.userId === userId);
  },

  saveDictionaries: (dictionaries: Dictionary[]) => {
    localStorage.setItem(STORAGE_KEYS.DICTIONARIES, JSON.stringify(dictionaries));
  },

  getWords: (userId: string): Word[] => {
    const data = localStorage.getItem(STORAGE_KEYS.WORDS);
    const all: Word[] = data ? JSON.parse(data) : [];
    // Dans une app réelle, on filtrerait ici par dictionnaire appartenant à l'utilisateur
    return all;
  },

  saveWords: (words: Word[]) => {
    localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
  }
};
