import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Filter, Search, MoreHorizontal } from 'lucide-react';
import { IELTSModule, ScoreLog } from '../types';
import { cn } from '../lib/utils';

interface LogTableProps {
  module: IELTSModule;
}

export default function LogTable({ module }: LogTableProps) {
  const [logs, setLogs] = useState<ScoreLog[]>([
    { id: '1', module, date: new Date().toISOString(), score: 7.5, notes: 'Struggled with Part 3 multiple choice.' },
    { id: '2', module, date: new Date(Date.now() - 86400000).toISOString(), score: 7.0, notes: 'Vocabulary was challenging.' },
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [newScore, setNewScore] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const addLog = () => {
    if (!newScore) return;
    const log: ScoreLog = {
      id: Date.now().toString(),
      module,
      date: new Date().toISOString(),
      score: parseFloat(newScore),
      notes: newNotes
    };
    setLogs([log, ...logs]);
    setNewScore('');
    setNewNotes('');
    setIsAdding(false);
  };

  const deleteLog = (id: string) => {
    setLogs(logs.filter(l => l.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-indigo-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search logs..." 
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all">
            <Filter size={18} />
            Filter
          </button>
        </div>
        
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
        >
          <Plus size={18} />
          Add Entry
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-[32px] border border-blue-100 shadow-xl shadow-blue-500/5 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Score (0-9)</label>
              <input 
                type="number" 
                step="0.5" 
                min="0" 
                max="9"
                value={newScore}
                onChange={(e) => setNewScore(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="e.g. 7.5"
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Session Notes</label>
              <input 
                type="text" 
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="Key challenges or successes..."
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-8">
            <button onClick={() => setIsAdding(false)} className="px-5 py-2.5 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
            <button onClick={addLog} className="px-8 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all">Save Performance</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Estimated Band</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress Map</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Session Notes</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log.id} className="group hover:bg-blue-50/30 transition-colors">
                <td className="px-8 py-5 text-sm font-semibold text-slate-900 tracking-tight">
                  {format(new Date(log.date), 'MMM dd, yyyy')}
                </td>
                <td className="px-8 py-5">
                  <span className={cn(
                    "inline-flex items-center px-3 py-1 rounded-full text-xs font-black ring-1 ring-inset",
                    log.score >= 7.5 ? "bg-emerald-50 text-emerald-600 ring-emerald-500/20" : 
                    log.score >= 6.5 ? "bg-blue-50 text-blue-600 ring-blue-500/20" : 
                    "bg-orange-50 text-orange-600 ring-orange-500/20"
                  )}>
                    {log.score.toFixed(1)}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <div className="w-32 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)] transition-all duration-700" 
                      style={{ width: `${(log.score / 9) * 100}%` }}
                    />
                  </div>
                </td>
                <td className="px-8 py-5 text-sm text-slate-500 font-medium truncate max-w-[240px]">
                  {log.notes || '---'}
                </td>
                <td className="px-8 py-5 text-right">
                  <button 
                    onClick={() => deleteLog(log.id)}
                    className="p-2 text-slate-200 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
          <div className="p-20 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-200 mx-auto">
              <Plus size={24} />
            </div>
            <p className="text-sm text-slate-400 font-medium">No records found for this module.</p>
          </div>
        )}
      </div>
    </div>
  );
}
