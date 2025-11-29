import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { X } from 'lucide-react';
import { DailyStats } from '../../types';

interface StatsViewProps {
  onClose: () => void;
}

const StatsView: React.FC<StatsViewProps> = ({ onClose }) => {
  const { stats, tasks } = useAppStore();

  // Prepare data for chart (Last 7 days)
  const data = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const stat = stats[dateStr];
    return {
      name: dayName,
      fullDate: dateStr,
      pomodoros: stat ? stat.pomodoros : 0,
      completed: stat ? stat.tasksCompleted : 0
    };
  });

  const totalPomos = (Object.values(stats) as DailyStats[]).reduce((acc, curr) => acc + curr.pomodoros, 0);
  const totalTasks = tasks.filter(t => t.completed).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-tomato-900/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-dark-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-white/50 dark:border-dark-600">
        <div className="flex items-center justify-between p-8 border-b border-gray-100 dark:border-dark-700">
          <h2 className="text-2xl font-bold font-display text-gray-900 dark:text-white">Activity Report</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-full transition-colors">
            <X size={24} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-2 gap-6 mb-10">
            <div className="bg-tomato-50 dark:bg-tomato-900/20 p-6 rounded-2xl border border-tomato-100 dark:border-tomato-900/30">
               <div className="text-4xl font-bold text-tomato-600 dark:text-tomato-400 mb-2 font-display">{totalPomos}</div>
               <div className="text-sm font-bold text-tomato-900/60 dark:text-tomato-200/60 uppercase tracking-wide">Total Hours Focused</div>
               <div className="text-xs text-tomato-400 mt-2 font-medium">{(totalPomos * 25 / 60).toFixed(1)} hours</div>
            </div>
            <div className="bg-gray-50 dark:bg-dark-700 p-6 rounded-2xl border border-gray-100 dark:border-dark-600">
               <div className="text-4xl font-bold text-gray-800 dark:text-gray-200 mb-2 font-display">{totalTasks}</div>
               <div className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Tasks Completed</div>
            </div>
          </div>

          <div className="h-64 w-full">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Focus Activity (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} 
                    dy={10}
                />
                <Tooltip 
                    cursor={{ fill: 'rgba(255, 99, 71, 0.1)', radius: 8 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontFamily: 'Poppins' }}
                />
                <Bar dataKey="pomodoros" radius={[6, 6, 6, 6]} barSize={32}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.pomodoros > 0 ? '#FF6347' : '#f3f4f6'} className="transition-all hover:opacity-80" />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsView;