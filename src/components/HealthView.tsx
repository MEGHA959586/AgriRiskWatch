import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Loader2, 
  TrendingUp, 
  ShieldCheck, 
  Zap 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { cn } from '../lib/utils';
import { Stats } from '../types';

export const HealthView = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  const cropData = Object.entries(stats.byCrop).map(([name, data]) => ({
    name,
    high: (data as any).high,
    medium: (data as any).medium,
    low: (data as any).low,
    total: (data as any).total
  })).sort((a, b) => b.total - a.total);

  const regionData = Object.entries(stats.byRegion).map(([name, data]) => ({
    name,
    high: (data as any).high,
    medium: (data as any).medium,
    low: (data as any).low,
    total: (data as any).total
  })).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Portfolio Health Analysis</h2>
          <p className="text-slate-500 mt-1 font-medium">Deep-dive into risk concentrations and geographic exposure.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl font-extrabold text-slate-600 hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2">
            <Download className="w-5 h-5" />
            Full Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Crop Risk Distribution */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Risk by Crop Type</h3>
              <p className="text-sm text-slate-400 font-medium">Concentration of risk across different commodities</p>
            </div>
          </div>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cropData} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                <Bar dataKey="low" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={32} name="Low Risk" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} barSize={32} name="Medium Risk" />
                <Bar dataKey="high" stackId="a" fill="#f43f5e" radius={[0, 12, 12, 0]} barSize={32} name="High Risk" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Geographic Risk Profile */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Geographic Profile</h3>
              <p className="text-sm text-slate-400 font-medium">Regional risk distribution and exposure</p>
            </div>
          </div>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} 
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                <Bar dataKey="low" stackId="a" fill="#10b981" barSize={40} name="Low Risk" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" barSize={40} name="Medium Risk" />
                <Bar dataKey="high" stackId="a" fill="#f43f5e" radius={[12, 12, 0, 0]} barSize={40} name="High Risk" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strategic Intelligence Section */}
      <div className="bg-slate-950 p-12 rounded-[4rem] text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-12 opacity-5">
          <TrendingUp className="w-96 h-96" />
        </div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-xl shadow-brand-900/40">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-3xl font-extrabold tracking-tight">Strategic Intelligence</h3>
            </div>
            <p className="text-slate-400 text-lg leading-relaxed mb-10 font-medium">
              Based on current risk concentrations, the system recommends re-balancing exposure in the <span className="text-brand-400 font-extrabold">Pune</span> region for <span className="text-brand-400 font-extrabold">Cotton</span> crops due to emerging pest threats.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Recommended Action</p>
                <p className="text-sm font-extrabold text-slate-200">Tighten LTV for new Cotton loans</p>
              </div>
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Portfolio Impact</p>
                <p className="text-sm font-extrabold text-emerald-400">-4.2% Risk Reduction</p>
              </div>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-10 rounded-[3rem]">
            <h4 className="text-xl font-extrabold mb-8 flex items-center gap-3">
              <Zap className="w-6 h-6 text-brand-400" />
              AI Risk Forecast
            </h4>
            <div className="space-y-8">
              {[
                { label: 'Climate Resilience', value: 78, color: 'bg-emerald-500' },
                { label: 'Market Stability', value: 42, color: 'bg-amber-500' },
                { label: 'Repayment Velocity', value: 91, color: 'bg-brand-500' }
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="text-slate-200">{item.value}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", item.color)} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
