import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { TrendingUp, Award, Clock, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

const mockData = [
  { name: 'Mon', score: 6.5 },
  { name: 'Tue', score: 7.0 },
  { name: 'Wed', score: 6.5 },
  { name: 'Thu', score: 7.5 },
  { name: 'Fri', score: 7.0 },
  { name: 'Sat', score: 8.0 },
  { name: 'Sun', score: 7.5 },
];

const moduleProgress = [
  { name: 'Listening', value: 85, color: '#3b82f6' },
  { name: 'Reading', value: 70, color: '#22c55e' },
  { name: 'Writing', value: 45, color: '#f97316' },
  { name: 'Speaking', value: 60, color: '#a855f7' },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Overall Band" 
          value="7.5" 
          change="+0.5 from last week" 
          icon={<TrendingUp className="text-emerald-500" size={20} />} 
        />
        <StatCard 
          label="Target Score" 
          value="8.5" 
          change="Aspiration Goal" 
          icon={<Award className="text-amber-500" size={20} />} 
        />
        <StatCard 
          label="Study Hours" 
          value="42h" 
          change="This month" 
          icon={<Clock className="text-blue-500" size={20} />} 
        />
        <StatCard 
          label="Words Learned" 
          value="342" 
          change="12 today" 
          icon={<ResponsiveContainer width="100%" height={24}><BarChart data={[{v:5},{v:8},{v:12},{v:7},{v:10}]}><Bar dataKey="v" fill="#3b82f6" radius={2}/></BarChart></ResponsiveContainer>} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-900 tracking-tight text-lg">Weekly Performance</h3>
            <select className="bg-slate-50 border border-slate-100 text-xs font-bold rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer">
              <option>Band Score</option>
              <option>Practice Hours</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  fontSize={12} 
                  tick={{fill: '#94A3B8', fontWeight: 500}} 
                  dy={15}
                />
                <YAxis 
                  domain={[0, 9]} 
                  axisLine={false} 
                  tickLine={false} 
                  fontSize={12} 
                  tick={{fill: '#94A3B8', fontWeight: 500}} 
                  dx={-10}
                />
                <Tooltip 
                  cursor={{ stroke: '#3b82f6', strokeWidth: 2, strokeDasharray: '5 5' }}
                  contentStyle={{ 
                    backgroundColor: '#0F172A', 
                    border: 'none', 
                    borderRadius: '16px',
                    padding: '12px 16px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                  }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}
                  labelStyle={{ color: '#94A3B8', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#3b82f6" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 3, stroke: '#fff', fill: '#3b82f6Shadow' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Module Breakdowns */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <h3 className="font-bold text-slate-900 mb-8 tracking-tight text-lg">Module Readiness</h3>
          <div className="space-y-6">
            {moduleProgress.map((module) => (
              <div key={module.name} className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: module.color }} />
                    <span className="text-sm font-semibold text-slate-600">{module.name}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{module.value}%</span>
                </div>
                <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${module.value}%`, backgroundColor: module.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full mt-10 group flex items-center justify-center gap-2 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all">
            Full Breakdown
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, change, icon }: { label: string, value: string, change: string | React.ReactNode, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="p-3 bg-slate-50 rounded-2xl">
          {icon}
        </div>
        <div className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full">
          Live
        </div>
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-light text-slate-900 tracking-tighter">{value}</span>
          <span className={cn(
            "text-xs font-bold",
            typeof change === 'string' && change.includes('+') ? "text-green-500" : "text-slate-400"
          )}>{change}</span>
        </div>
        <div className="w-full h-1 bg-slate-100 rounded-full mt-6 overflow-hidden">
          <div className="bg-blue-500 h-full w-[75%] rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)]" />
        </div>
      </div>
    </div>
  );
}
