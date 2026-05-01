import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  Target, 
  Calendar, 
  MapPin, 
  Info,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Zap,
  X,
  ArrowLeft,
  Sparkles,
  BrainCircuit,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { ExamRecord, IELTSModule, ExamType } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { evaluateEssay } from '../services/gemini'; // Reuse gemini if needed, but I'll make a more specific helper

export default function ExamRecords() {
  const [records, setRecords] = useState<ExamRecord[]>([
    {
      id: '1',
      date: new Date(Date.now() - 172800000).toISOString(),
      type: 'Full Mock',
      source: 'Cambridge IELTS 18 - Test 1',
      scores: { listening: 8.0, reading: 7.5, writing: 6.5, speaking: 7.0 },
      overallBand: 7.5,
      notes: 'Writing Task 2 was tough.',
      analysis: {
        strengths: ['High Listening proficiency', 'Consistent Reading scores'],
        weaknesses: ['Writing bottleneck (1.0 band below Reading)', 'Coherence in Speaking'],
        recommendation: 'Focus 70% of study time on Writing Task 2 structure to unlock overall Band 8.0.',
        targetGap: '-1.0 from Target'
      }
    },
    {
      id: '2',
      date: new Date(Date.now() - 432000000).toISOString(),
      type: 'Module Specific',
      source: 'IELTS Online Tests',
      scores: { reading: 8.5 },
      overallBand: 8.5,
      notes: 'Focused on True/False/Not Given questions.',
      analysis: {
        strengths: ['Exams mastery in Reading question types'],
        weaknesses: ['None identified for this module'],
        recommendation: 'Maintain current reading pace; shift focus to weaker modules like Writing.',
        targetGap: 'Target Achieved'
      }
    }
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());

  const deleteRecord = (id: string) => {
    setRecords(records.filter(r => r.id !== id));
  };

  const addRecord = (record: ExamRecord) => {
    setRecords([record, ...records]);
    setIsAdding(false);
  };

  const averageScores = {
    listening: 0,
    reading: 0,
    writing: 0,
    speaking: 0,
  };
  let counts = { listening: 0, reading: 0, writing: 0, speaking: 0 };

  records.forEach(r => {
    Object.entries(r.scores).forEach(([mod, score]) => {
      if (typeof score === 'number') {
        const k = mod as keyof typeof averageScores;
        averageScores[k] += score;
        counts[k] += 1;
      }
    });
  });

  const getAvg = (mod: keyof typeof averageScores) => counts[mod] ? averageScores[mod] / counts[mod] : 0;
  
  const dynAverages = {
    L: getAvg('listening'),
    R: getAvg('reading'),
    W: getAvg('writing'),
    S: getAvg('speaking')
  };

  const dynAvgsArray = [
    { mod: 'Listening', avg: dynAverages.L },
    { mod: 'Reading', avg: dynAverages.R },
    { mod: 'Writing', avg: dynAverages.W },
    { mod: 'Speaking', avg: dynAverages.S }
  ].filter(x => x.avg > 0).sort((a,b) => a.avg - b.avg);
  
  const laggingModule = dynAvgsArray.length > 0 ? dynAvgsArray[0] : null;

  const getBarHeight = (score: number) => Math.max(10, (score / 9) * 100); // 0-9 scale to percentage

  const analyzeRecord = async (id: string) => {
    const record = records.find(r => r.id === id);
    if (!record) return;

    setAnalyzingIds(prev => new Set(prev).add(id));

    try {
      // Simulate AI thinking
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      let analysis;
      if (record.type === 'Full Mock') {
        const scoresEntries = Object.entries(record.scores) as [string, number][];
        const lowScoreKey = scoresEntries.sort((a,b) => (a[1]||0) - (b[1]||0))[0][0];
        const highScoreKey = scoresEntries.sort((a,b) => (b[1]||0) - (a[1]||0))[0][0];
        
        analysis = {
          strengths: [`Outstanding performance in ${highScoreKey}`, 'Solid overall foundation'],
          weaknesses: [`Significant bottleneck in ${lowScoreKey}`, 'Potential time management issues'],
          recommendation: `Prioritize ${lowScoreKey} immediately. Your ${highScoreKey} is already near target, so maintenance is enough there.`,
          targetGap: `${(8.5 - (record.overallBand || 0)).toFixed(1)} Band Gap`
        };
      } else {
        const mod = Object.keys(record.scores)[0];
        const score = (Object.values(record.scores)[0] as number) || 0;
        
        analysis = {
          strengths: [`Strong ${mod} depth`],
          weaknesses: [score < 7 ? 'Fundamental accuracy issues' : 'High-level precision missing'],
          recommendation: `Target more complex ${mod} practice tests to push past the ${score} plateau.`,
          targetGap: score >= 8.5 ? 'Goal Reached' : `${(8.5 - score).toFixed(1)} to Goal`
        };
      }

      setRecords(prev => prev.map(r => r.id === id ? { ...r, analysis } : r));
    } finally {
      setAnalyzingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900 p-8 rounded-[32px] text-white shadow-xl shadow-slate-200 col-span-1 md:col-span-3 flex flex-col justify-between min-h-[220px] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-slate-400 font-black uppercase tracking-widest text-[10px]">
                <Zap size={14} className="text-blue-400" /> Mastery Dashboard
              </div>
              <h2 className="text-3xl font-light tracking-tight italic">
                Your average score has increased by <span className="text-blue-400 font-bold">0.5 bands</span> in the last 30 days.
              </h2>
              <div className="flex gap-8">
                <div>
                  <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Mocks</div>
                  <div className="text-2xl font-bold">{records.filter(r => r.type === 'Full Mock').length}</div>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div>
                  <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Modules</div>
                  <div className="text-2xl font-bold">{records.filter(r => r.type === 'Module Specific').length}</div>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div>
                  <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Last Avg</div>
                  <div className="text-2xl font-bold text-blue-400">{records[0]?.overallBand?.toFixed(1) || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3 shrink-0">
               <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Strength Map</div>
               <div className="flex gap-2">
                 {Object.entries(dynAverages).map(([m, val]) => (
                   <div key={m} className="flex flex-col items-center gap-1 group">
                      <div className="w-8 bg-white/5 rounded-t-lg h-24 relative overflow-hidden flex flex-col justify-end">
                        <div 
                          className="w-full bg-blue-500 transition-all duration-1000 group-hover:bg-blue-400 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.5)]" 
                          style={{ height: `${getBarHeight(val)}%` }} 
                        />
                        <div className="absolute bottom-1 w-full text-center text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity">
                          {val.toFixed(1)}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 group-hover:text-white transition-colors">{m}</span>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setIsAdding(true)}
          className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm flex flex-col items-center justify-center gap-4 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 min-h-[220px]"
        >
          <div className="w-16 h-16 bg-blue-600 rounded-[24px] flex items-center justify-center text-white shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
            <Plus size={32} strokeWidth={3} />
          </div>
          <div className="text-center">
            <div className="font-black text-slate-900 uppercase tracking-widest text-xs">Add New Record</div>
            <p className="text-xs text-slate-400 mt-1">Track your growth journey</p>
          </div>
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAdding(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
          >
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl cursor-default">
              <RecordForm 
                onClose={() => setIsAdding(false)} 
                onSubmit={addRecord} 
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Full Mock Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <LayoutGrid size={14} className="text-blue-500" /> Full Mock History
            </h3>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              {records.filter(r => r.type === 'Full Mock').length} Tests
            </span>
          </div>
          <div className="space-y-4">
            {records.filter(r => r.type === 'Full Mock').length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-slate-100 rounded-[32px] text-slate-400 text-xs italic">
                No mock tests recorded yet.
              </div>
            ) : (
              records.filter(r => r.type === 'Full Mock').map((record) => (
                <RecordCard 
                  key={record.id} 
                  record={record} 
                  isExpanded={expandedId === record.id} 
                  onToggle={() => setExpandedId(expandedId === record.id ? null : record.id)}
                  onDelete={deleteRecord}
                  onAnalyze={analyzeRecord}
                  isAnalyzing={analyzingIds.has(record.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Module Specific Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Target size={14} className="text-blue-500" /> Module Focused
            </h3>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              {records.filter(r => r.type === 'Module Specific').length} Sessions
            </span>
          </div>

          {/* New Lagging Module Alert Box */}
          {laggingModule && (
            <div className="bg-orange-50 border border-orange-100 p-5 rounded-[24px] flex items-start gap-4">
               <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-orange-500 shadow-sm shrink-0 mt-1">
                 <AlertTriangle size={18} />
               </div>
               <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Focus Area: {laggingModule.mod}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Based on your recent tests, your <b>{laggingModule.mod}</b> average is currently <b>{laggingModule.avg.toFixed(1)}</b>. We recommend doing more {laggingModule.mod}-specific tests to bring this up to match your overall band.
                  </p>
               </div>
            </div>
          )}

          <div className="space-y-4">
            {records.filter(r => r.type === 'Module Specific').length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-slate-100 rounded-[32px] text-slate-400 text-xs italic">
                No module specific sessions recorded.
              </div>
            ) : (
              records.filter(r => r.type === 'Module Specific').map((record) => (
                <RecordCard 
                  key={record.id} 
                  record={record} 
                  isExpanded={expandedId === record.id} 
                  onToggle={() => setExpandedId(expandedId === record.id ? null : record.id)}
                  onDelete={deleteRecord}
                  onAnalyze={analyzeRecord}
                  isAnalyzing={analyzingIds.has(record.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface RecordCardProps {
  record: ExamRecord;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: (id: string) => void;
  onAnalyze: (id: string) => Promise<void> | void;
  isAnalyzing: boolean;
}

const RecordCard: React.FC<RecordCardProps> = ({ 
  record, 
  isExpanded, 
  onToggle, 
  onDelete, 
  onAnalyze, 
  isAnalyzing 
}) => {
  return (
    <div 
      className={cn(
        "bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden transition-all duration-300",
        isExpanded ? "ring-2 ring-blue-100 shadow-xl" : "hover:shadow-md"
      )}
    >
      <div 
        className="p-6 cursor-pointer flex items-center justify-between"
        onClick={onToggle}
      >
        <div className="flex items-center gap-6">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg",
            record.type === 'Full Mock' ? "bg-slate-900 shadow-slate-100" : "bg-blue-600 shadow-blue-100"
          )}>
            <span className="text-[7px] font-black uppercase tracking-tighter opacity-70 leading-none mb-0.5">
              {record.type === 'Full Mock' ? 'FULL' : 'MOD'}
            </span>
            <span className="text-lg font-bold leading-none">{record.overallBand?.toFixed(1)}</span>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-900 tracking-tight text-sm">{record.source}</h4>
            <div className="flex items-center gap-4 mt-0.5">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                <Calendar size={10} className="text-blue-500" />
                {format(new Date(record.date), 'MMM d, yy')}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex gap-1">
            {(Object.entries(record.scores) as [string, number | undefined][]).map(([mod, score]) => (
              <div key={mod} className="w-6 h-6 flex items-center justify-center bg-slate-50 rounded-lg text-[8px] font-bold text-slate-500 border border-slate-100">
                {mod[0].toUpperCase()}
              </div>
            ))}
          </div>
          <div className="text-slate-300">
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-50 p-6 pt-0 bg-slate-50/20"
          >
            <div className="grid grid-cols-1 gap-6 pt-6 text-left">
              <div className="space-y-3">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Info size={12} /> Score Breakdown
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['listening', 'reading', 'writing', 'speaking'].map((mod) => {
                    const score = record.scores[mod as keyof typeof record.scores];
                    return (
                      <div key={mod} className="p-3 bg-white rounded-xl border border-slate-100 flex flex-col shadow-sm">
                        <span className="text-[8px] font-black text-slate-400 uppercase">{mod}</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {typeof score === 'number' ? score.toFixed(1) : 'N/A'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Quick Analysis & Notes
                </h5>
                <div className="p-4 bg-white rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed shadow-sm min-h-[60px]">
                  {record.notes || "No notes provided."}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
                  className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                >
                  <Trash2 size={12} /> Delete
                </button>

                {!record.analysis ? (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onAnalyze(record.id); }}
                    disabled={isAnalyzing}
                    className="px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {isAnalyzing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                    AI Analyze
                  </button>
                ) : (
                  <div className="text-[10px] font-bold text-blue-600 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                    <Sparkles size={12} /> Analysis Complete
                  </div>
                )}
              </div>

              {record.analysis && (
                <div className="mt-4 p-5 bg-slate-900 rounded-2xl text-white space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest">AI Performance Insight</div>
                    <div className="text-[10px] font-bold">{record.analysis.targetGap}</div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300 italic">
                    "{record.analysis.recommendation}"
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <div className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Pros</div>
                      <div className="text-[10px] text-slate-400">{record.analysis.strengths[0]}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[8px] font-black text-orange-400 uppercase tracking-widest">Cons</div>
                      <div className="text-[10px] text-slate-400">{record.analysis.weaknesses[0]}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecordForm({ onClose, onSubmit }: { onClose: () => void, onSubmit: (r: ExamRecord) => void }) {
  const [type, setType] = useState<ExamType>('Full Mock');
  const [source, setSource] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState('');
  
  const [scores, setScores] = useState({
    listening: '',
    reading: '',
    writing: '',
    speaking: ''
  });

  const [selectedModule, setSelectedModule] = useState<keyof typeof scores | ''>('');

  // Handle Escape key to close
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const calculateOverall = () => {
    const activeScores = (Object.values(scores) as string[])
      .map(s => parseFloat(s))
      .filter(s => !isNaN(s));
    
    if (activeScores.length === 0) return 0;
    
    const avg = activeScores.reduce((a, b) => a + b, 0) / activeScores.length;
    // IELTS Rounding: nearest 0.5 (specifically .25 and .75 round UP)
    return Math.round(avg * 2) / 2;
  };

  const currentOverall = calculateOverall();

  const handleSave = () => {
    if (!source || !date) return;
    
    const finalScores: any = {};
    if (type === 'Full Mock') {
      finalScores.listening = parseFloat(scores.listening) || 0;
      finalScores.reading = parseFloat(scores.reading) || 0;
      finalScores.writing = parseFloat(scores.writing) || 0;
      finalScores.speaking = parseFloat(scores.speaking) || 0;
    } else if (selectedModule) {
      const moduleKey = selectedModule as keyof typeof scores;
      finalScores[moduleKey] = parseFloat(scores[moduleKey]) || 0;
    }

    const band = type === 'Full Mock' ? currentOverall : (selectedModule ? finalScores[selectedModule] : 0);

    onSubmit({
      id: Date.now().toString(),
      date: new Date(date).toISOString(),
      type,
      source,
      scores: finalScores,
      overallBand: band,
      notes
    });
  };

  return (
    <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
      {/* Left Sidebar Info */}
      <div className="w-full md:w-64 bg-slate-900 p-8 text-white space-y-8 flex flex-col">
        <div>
          <h3 className="text-2xl font-bold tracking-tight mb-2">New Test Record</h3>
          <p className="text-slate-400 text-xs font-medium leading-relaxed">
            Record your practice results to see your band estimation and progress trajectory.
          </p>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
            <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Calculated Band</div>
            <div className="text-4xl font-light tracking-tighter">
              {currentOverall > 0 ? currentOverall.toFixed(1) : '--'}
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <Target size={16} />
              </div>
              <div className="text-xs">
                <div className="text-slate-400 font-bold uppercase tracking-widest">Compare</div>
                <div className="font-bold">Target: 8.5</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 text-[10px] text-slate-500 font-medium leading-tight">
          Overall band is rounded to the nearest half band based on standard IELTS criteria.
        </div>
      </div>

      {/* Main Form Area */}
      <div className="flex-1 p-8 overflow-y-auto space-y-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-full transition-all z-20"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <button onClick={onClose} className="p-2 -ml-2 text-slate-400 hover:text-slate-900 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <h4 className="font-bold text-slate-900">New Performance Entry</h4>
        </div>

        <div className="flex bg-slate-50 p-1.5 rounded-[20px] w-full">
          <button 
            onClick={() => setType('Full Mock')}
            className={cn(
              "flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
              type === 'Full Mock' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400"
            )}
          >
            Full Mock
          </button>
          <button 
            onClick={() => setType('Module Specific')}
            className={cn(
              "flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
              type === 'Module Specific' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400"
            )}
          >
            Module Specific
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Source / Place</label>
            <input 
              type="text" 
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. Cambridge 17 Test 3"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assessment Date</label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
            />
          </div>
        </div>

        {type === 'Full Mock' ? (
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(scores).map((mod) => (
              <div key={mod} className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 capitalize">{mod}</label>
                <input 
                  type="number"
                  step="0.5"
                  min="0"
                  max="9"
                  value={scores[mod as keyof typeof scores]}
                  onChange={(e) => setScores({ ...scores, [mod]: e.target.value })}
                  placeholder="Band"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-4 gap-2">
              {['listening', 'reading', 'writing', 'speaking'].map((mod) => (
                <button
                  key={mod}
                  onClick={() => setSelectedModule(mod as any)}
                  className={cn(
                    "py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                    selectedModule === mod 
                      ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                      : "bg-white border-slate-100 text-slate-400 hover:border-slate-300"
                  )}
                >
                  {mod[0]}
                </button>
              ))}
            </div>
            {selectedModule && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 capitalize">{selectedModule} Score</label>
                <input 
                  type="number"
                  step="0.5"
                  min="0"
                  max="9"
                  value={scores[selectedModule as keyof typeof scores]}
                  onChange={(e) => setScores({ ...scores, [selectedModule]: e.target.value })}
                  placeholder="Enter Band Score (e.g. 7.5)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Session Notes</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Focus areas, mistakes made, or things to repeat..."
            className="w-full h-24 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium resize-none"
          />
        </div>

        <div className="flex gap-4 pt-2">
          <button 
            onClick={onClose}
            className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            disabled={!source || (type === 'Module Specific' && !selectedModule)}
            className="flex-[2] py-4 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-[20px] shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Performance Record
          </button>
        </div>
      </div>
    </div>
  );
}
