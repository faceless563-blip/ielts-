import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Loader2, Play, RefreshCw, MessageSquare, Award, AlertCircle } from 'lucide-react';
import { getSpeakingFeedback } from '../services/gemini';
import { cn } from '../lib/utils';

export default function SpeakingLab() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [currentPrompt, setCurrentPrompt] = useState("Describe a place you visited that had a significant impact on you.");
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setTranscript(prev => prev + event.results[i][0].transcript + ' ');
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      setFeedback(null);
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleEvaluate = async () => {
    if (!transcript) return;
    setIsEvaluating(true);
    try {
      const result = await getSpeakingFeedback(transcript, currentPrompt);
      setFeedback(result);
    } catch (error) {
      console.error('Speaking evaluation failed:', error);
      alert('Failed to evaluate speaking. Please check your API key.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const nextPrompt = () => {
    const prompts = [
      "Describe a place you visited that had a significant impact on you.",
      "Talk about a teacher who influenced your life positively.",
      "Describe a piece of technology that you find very useful.",
      "Discuss a traditional festival in your country.",
      "Describe an important decision you made in your life."
    ];
    const currentIndex = prompts.indexOf(currentPrompt);
    setCurrentPrompt(prompts[(currentIndex + 1) % prompts.length]);
    setTranscript('');
    setFeedback(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Prompt Card */}
      <div className="bg-slate-900 p-10 rounded-[32px] text-white shadow-xl shadow-slate-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm ring-1 ring-white/10">
              Current Prompt
            </div>
            <button 
              onClick={nextPrompt}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm"
              title="Next Prompt"
            >
              <RefreshCw size={18} />
            </button>
          </div>
          <h3 className="text-3xl font-light leading-tight max-w-2xl italic tracking-tight">
            "{currentPrompt}"
          </h3>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><Clock size={14} /> 2 Minute Response</span>
            <span className="flex items-center gap-1.5"><MessageSquare size={14} /> Part 2 Mock</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Interaction Area */}
        <div className="bg-white p-10 rounded-[32px] border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-8 min-h-[400px]">
          <div className="relative">
            <AnimatePresence>
              {isRecording && (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.5, repeatType: 'reverse' }}
                  className="absolute inset-0 bg-blue-100 rounded-full blur-2xl"
                />
              )}
            </AnimatePresence>
            <button 
              onClick={toggleRecording}
              className={cn(
                "relative z-10 w-24 h-24 rounded-[32px] flex items-center justify-center transition-all duration-300 shadow-xl",
                isRecording 
                  ? "bg-rose-500 text-white shadow-rose-200 hover:scale-95" 
                  : "bg-blue-600 text-white shadow-blue-200 hover:scale-105"
              )}
            >
              {isRecording ? <Square fill="currentColor" size={32} /> : <Mic size={32} />}
            </button>
          </div>

          <div className="text-center space-y-2">
            <h4 className="font-bold text-slate-900 tracking-tight text-lg">
              {isRecording ? "Listening..." : "Ready to speak?"}
            </h4>
            <p className="text-sm text-slate-500 max-w-[240px]">
              {isRecording ? "Focus on speaking naturally without checking the timer." : "Click to record your response for AI grading."}
            </p>
          </div>

          {transcript && !isRecording && (
            <button 
              onClick={handleEvaluate}
              disabled={isEvaluating}
              className="w-full py-4 px-6 bg-slate-900 text-white font-bold rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Evaluating...
                </>
              ) : (
                <>
                  <Award size={20} />
                  Generate Performance Report
                </>
              )}
            </button>
          )}
        </div>

        {/* Transcript / Feedback Area */}
        <div className="bg-white rounded-[32px] border border-slate-100 p-10 overflow-y-auto max-h-[500px] shadow-sm">
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.div 
                key="feedback"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center grow gap-5 mb-6">
                  <div className="w-20 h-20 bg-blue-50 rounded-3xl border border-blue-100 flex items-center justify-center text-4xl font-light text-blue-600 shadow-inner">
                    {feedback.bandScore.toFixed(1)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xl tracking-tight leading-none">Speaking Band</h4>
                    <p className="text-[10px] text-slate-400 mt-2 uppercase font-black tracking-widest">Master Accuracy</p>
                  </div>
                </div>

                <SpeakingCategory title="Fluency & Coherence" content={feedback.feedback.fluency} />
                <SpeakingCategory title="Lexical Resource" content={feedback.feedback.vocabulary} />
                <SpeakingCategory title="Grammatical Range" content={feedback.feedback.grammar} />
                <SpeakingCategory title="Pronunciation" content={feedback.feedback.pronunciation} />

                <div className="pt-6 border-t border-slate-100">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5 font-display">
                    <AlertCircle size={14} className="text-blue-500" /> Summary Breakdown
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed italic bg-slate-50 p-4 rounded-2xl border border-slate-50">"{feedback.feedback.summary}"</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="transcript"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time Transcript</h4>
                  {transcript && <button onClick={() => setTranscript('')} className="text-xs font-bold text-blue-600 px-2 py-1 bg-blue-50 rounded-lg">Clear</button>}
                </div>
                <div className={cn(
                  "text-sm leading-relaxed min-h-[200px] transition-all duration-500",
                  transcript ? "text-slate-800" : "text-slate-300 italic"
                )}>
                  {transcript || "Your professional speech evaluation will appear here once you stop recording..."}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SpeakingCategory({ title, content }: { title: string, content: string }) {
  return (
    <div className="space-y-1">
      <h5 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{title}</h5>
      <p className="text-xs text-slate-600 leading-normal">{content}</p>
    </div>
  );
}

function Clock({ size, className }: { size?: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
