export type IELTSModule = 'Listening' | 'Reading' | 'Writing' | 'Speaking';

export interface ScoreLog {
  id: string;
  module: IELTSModule;
  date: string;
  score: number;
  notes?: string;
}

export interface EssayFeedback {
  id: string;
  date: string;
  taskType: 1 | 2;
  prompt: string;
  essay: string;
  bandScore: number;
  feedback: {
    taskResponse: string;
    coherence: string;
    vocabulary: string;
    grammar: string;
    summary: string;
    suggestions: string[];
  };
}

export interface VocabularyWord {
  id: string;
  word: string;
  meaning: string;
  example: string;
  category: string;
  learned: boolean;
}

export type ExamType = 'Full Mock' | 'Module Specific';

export interface ExamRecord {
  id: string;
  date: string;
  type: ExamType;
  source: string; // e.g., Cambridge 18, British Council, etc.
  scores: {
    listening?: number;
    reading?: number;
    writing?: number;
    speaking?: number;
  };
  overallBand?: number;
  notes?: string;
  analysis?: {
    strengths: string[];
    weaknesses: string[];
    recommendation: string;
    targetGap?: string;
  };
}
