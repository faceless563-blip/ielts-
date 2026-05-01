import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  PenTool, 
  Mic, 
  BookOpen, 
  Headphones, 
  MessageSquare,
  BarChart2,
  Settings,
  Calendar,
  Layers,
  ClipboardList
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'writing', label: 'Writing Lab', icon: PenTool },
    { id: 'speaking', label: 'Speaking Lab', icon: Mic },
    { id: 'reading', label: 'Reading Logs', icon: BookOpen },
    { id: 'listening', label: 'Listening Logs', icon: Headphones },
    { id: 'exam-record', label: 'Exam Record', icon: ClipboardList },
    { id: 'vocab', label: 'Vocabulary', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Layers size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">IELTS Path</h1>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  activeTab === item.id 
                    ? "bg-blue-50 text-blue-700 font-semibold" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon size={20} className={cn(
                  "transition-colors",
                  activeTab === item.id ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
                )} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6">
          <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl shadow-slate-200/50">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Pro Account</p>
            <p className="text-sm mb-4 text-slate-200 leading-snug">Upgrade for personalized AI feedback on Writing & Speaking.</p>
            <button className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 transition-colors rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20">Go Premium</button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[#F8F9FA]">
        <header className="h-16 bg-white/80 backdrop-blur-md border-bottom border-slate-200 sticky top-0 z-10 px-8 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800 capitalize">
            {menuItems.find(m => m.id === activeTab)?.label}
          </h2>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
              <BarChart2 size={20} />
            </button>
            <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
              <Settings size={20} />
            </button>
            <div className="flex items-center gap-3 bg-white pl-1 pr-4 py-1 rounded-full border border-slate-200 shadow-sm ml-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-400 font-bold text-xs ring-1 ring-slate-100">
                JD
              </div>
              <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Goal</span>
                <span className="text-[11px] font-bold text-slate-900">8.5 Band</span>
              </div>
            </div>
          </div>
        </header>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-8 max-w-7xl mx-auto"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
