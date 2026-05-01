import React, { useState } from 'react';
import { Plus, Search, CheckCircle, Circle, Trash2, Tag, Book } from 'lucide-react';
import { VocabularyWord } from '../types';
import { cn } from '../lib/utils';

export default function Vocabulary() {
  const [words, setWords] = useState<VocabularyWord[]>([
    { id: '1', word: 'Pragmatic', meaning: 'Dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations.', example: 'A pragmatic approach to politics is often the most effective.', category: 'Academic', learned: false },
    { id: '2', word: 'Meticulous', meaning: 'Showing great attention to detail; very careful and precise.', example: 'The researchers were meticulous in their documentation.', category: 'Adjective', learned: true },
    { id: '3', word: 'Paradigm', meaning: 'A typical example or pattern of something; a model.', example: 'The society was built on a paradigm of cooperation.', category: 'Noun', learned: false },
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const toggleLearned = (id: string) => {
    setWords(words.map(w => w.id === id ? { ...w, learned: !w.learned } : w));
  };

  const deleteWord = (id: string) => {
    setWords(words.filter(w => w.id !== id));
  };

  const filteredWords = words.filter(w => 
    w.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search vocabulary..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
          />
        </div>
        
        <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
          <Plus size={18} />
          Add New Word
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredWords.map((word) => (
          <div key={word.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden relative">
            {word.learned && (
              <div className="absolute top-0 right-0 bg-blue-500 text-white px-4 py-1.5 rounded-bl-[20px] text-[10px] font-black uppercase tracking-widest shadow-sm">
                Mastered
              </div>
            )}
            
            <div className="flex items-start justify-between mb-5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900 leading-none tracking-tight">{word.word}</h3>
                  <span className="px-2 py-0.5 bg-slate-50 text-[10px] font-black text-slate-400 border border-slate-100 rounded-full uppercase tracking-widest">
                    {word.category}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6 line-clamp-3">
              {word.meaning}
            </p>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-8">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Book size={12} className="text-blue-500" /> Usage Sample
              </div>
              <p className="text-xs text-slate-500 italic leading-relaxed">"{word.example}"</p>
            </div>

            <div className="flex items-center justify-between pt-5 border-t border-slate-50">
              <button 
                onClick={() => toggleLearned(word.id)}
                className={cn(
                  "flex items-center gap-2 text-xs font-bold transition-colors",
                  word.learned ? "text-blue-600 font-black" : "text-slate-400 hover:text-blue-600"
                )}
              >
                {word.learned ? <CheckCircle size={18} /> : <Circle size={18} />}
                {word.learned ? "Mastered" : "Mark Mastered"}
              </button>
              
              <button 
                onClick={() => deleteWord(word.id)}
                className="p-2 text-slate-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredWords.length === 0 && (
        <div className="text-center py-20 px-8 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200">
          <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-slate-200 mx-auto mb-4 shadow-sm">
            <Tag size={32} />
          </div>
          <h4 className="font-bold text-slate-800">No words found</h4>
          <p className="text-sm text-slate-500 mt-2">Try searching for something else or add a new word to your list.</p>
        </div>
      )}
    </div>
  );
}
