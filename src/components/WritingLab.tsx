import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Loader2, Award, CheckCircle2, AlertCircle, RefreshCw, PenTool } from 'lucide-react';
import { evaluateEssay } from '../services/gemini';
import { EssayFeedback } from '../types';
import { cn } from '../lib/utils';

export default function WritingLab() {
  const [taskType, setTaskType] = useState<1 | 2>(1);
  const [prompt, setPrompt] = useState('');
  const [essay, setEssay] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<EssayFeedback | null>(null);

  const handleEvaluate = async () => {
    if (!prompt || !essay) return;
    setIsEvaluating(true);
    try {
      const result = await evaluateEssay(prompt, essay, taskType);
      setFeedback({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        taskType,
        prompt,
        essay,
        ...result
      });
    } catch (error) {
      console.error('Evaluation failed:', error);
      alert('Failed to evaluate essay. Please check your API key.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const wordCount = essay.trim() === '' ? 0 : essay.trim().split(/\s+/).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-2xl w-fit">
            <button 
              onClick={() => setTaskType(1)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                taskType === 1 ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Task 1
            </button>
            <button 
              onClick={() => setTaskType(2)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                taskType === 2 ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Task 2
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prompt</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Paste your essay prompt here..."
              className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Essay</label>
              <div className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded-full",
                taskType === 1 
                  ? (wordCount >= 150 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")
                  : (wordCount >= 250 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")
              )}>
                {wordCount} / {taskType === 1 ? 150 : 250} words
              </div>
            </div>
            <textarea 
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="Type your essay here..."
              className="w-full h-[400px] p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm leading-relaxed outline-none resize-none font-mono"
            />
          </div>

          <button 
            onClick={handleEvaluate}
            disabled={isEvaluating || !essay || !prompt}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analyzing with Gemini...
              </>
            ) : (
              <>
                <Send size={20} />
                Get Feedback
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="relative">
        <AnimatePresence mode="wait">
          {!feedback ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center p-8 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm">
                <PenTool size={32} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">No report yet</h4>
                <p className="text-sm text-slate-500 max-w-xs">Complete your essay and click "Get Feedback" to see your predicted band score and detailed analysis.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key={feedback.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-8 overflow-y-auto max-h-[800px]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 leading-none mb-2">Evaluation Report</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">IELTS Task {feedback.taskType} Analysis</p>
                </div>
                <div className="flex flex-col items-center p-4 bg-blue-600 rounded-[20px] text-white shadow-lg shadow-blue-100">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Predicted</span>
                  <span className="text-3xl font-black leading-none mt-1">{feedback.bandScore.toFixed(1)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FeedbackCategory title="Task Response" content={feedback.feedback.taskResponse} />
                <FeedbackCategory title="Coherence & Cohesion" content={feedback.feedback.coherence} />
                <FeedbackCategory title="Lexical Resource" content={feedback.feedback.vocabulary} />
                <FeedbackCategory title="Grammatical Range" content={feedback.feedback.grammar} />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <CheckCircle2 className="text-emerald-500" size={20} />
                  Summary
                </div>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">{feedback.feedback.summary}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <AlertCircle className="text-amber-500" size={20} />
                  Suggestions for Improvement
                </div>
                <ul className="space-y-2">
                  {feedback.feedback.suggestions.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="mt-1 w-1.5 h-1.5 bg-amber-400 rounded-full flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <button 
                onClick={() => setFeedback(null)}
                className="w-full py-3 flex items-center justify-center gap-2 text-slate-400 hover:text-slate-900 font-semibold text-sm transition-colors"
              >
                <RefreshCw size={16} />
                Clear and Start New
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FeedbackCategory({ title, content }: { title: string, content: string }) {
  return (
    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
      <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h5>
      <p className="text-xs text-slate-700 leading-normal">{content}</p>
    </div>
  );
}
