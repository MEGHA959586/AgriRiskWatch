import React, { useState, useEffect } from 'react';
import { 
  Users, 
  AlertTriangle, 
  TrendingDown, 
  CheckCircle2, 
  Plus, 
  Search, 
  MapPin, 
  ChevronRight, 
  Loader2, 
  ShieldAlert, 
  ArrowUpRight 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { cn } from '../lib/utils';
import { Farmer, Stats } from '../types';
import { RiskBadge } from './RiskBadge';
import { StatCard } from './StatCard';

export const Dashboard = ({ onSelectFarmer, onAddFarmer }: { onSelectFarmer: (id: number) => void, onAddFarmer: () => void }) => {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [farmersRes, statsRes] = await Promise.all([
          fetch('/api/farmers'),
          fetch('/api/stats')
        ]);
        const [farmersData, statsData] = await Promise.all([
          farmersRes.json(),
          statsRes.json()
        ]);
        setFarmers(farmersData);
        setStats(statsData);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
          <p className="text-sm font-medium text-slate-500 animate-pulse">Loading intelligence...</p>
        </div>
      </div>
    );
  }

  const chartData = [
    { name: 'Low Risk', value: stats?.low || 0, fill: '#10b981' },
    { name: 'Medium Risk', value: stats?.medium || 0, fill: '#f59e0b' },
    { name: 'High Risk', value: stats?.high || 0, fill: '#f43f5e' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            <span className="text-[10px] font-black text-brand-600 uppercase tracking-[0.2em]">Live Intelligence</span>
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Executive Dashboard</h2>
          <p className="text-slate-500 mt-1 font-medium">Predictive risk monitoring for the agricultural lending portfolio.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 overflow-hidden">
                  <img src={`https://picsum.photos/seed/${i + 50}/100/100`} alt="user" />
                </div>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-500">12 Officers Online</span>
          </div>
          <button 
            onClick={onAddFarmer}
            className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all shadow-2xl shadow-brand-200 flex items-center gap-2 group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            Register Farmer
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Active Farmers" 
          value={stats?.total} 
          subValue="Active portfolio" 
          icon={Users} 
          color="bg-brand-50 text-brand-600"
        />
        <StatCard 
          title="High Risk (>70%)" 
          value={stats?.high} 
          subValue="Requires intervention" 
          icon={AlertTriangle} 
          trend="up"
          trendValue="12%"
          color="bg-rose-50 text-rose-600"
        />
        <StatCard 
          title="Medium Risk (30-70%)" 
          value={stats?.medium} 
          subValue="Monitor closely" 
          icon={TrendingDown} 
          color="bg-amber-50 text-amber-600"
        />
        <StatCard 
          title="Portfolio Health" 
          value={`${Math.round(((stats?.low || 0) / (stats?.total || 1)) * 100)}%`} 
          subValue="Low risk ratio" 
          icon={CheckCircle2} 
          trend="down"
          trendValue="2.4%"
          color="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Main Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Risk Distribution Chart */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-50 rounded-full blur-3xl opacity-20 -mr-32 -mt-32" />
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Risk Distribution</h3>
                <p className="text-sm text-slate-400 font-medium">90-day default probability forecast across portfolio</p>
              </div>
              <div className="flex gap-3">
                {['Low', 'Med', 'High'].map((label, i) => (
                  <span key={label} className="flex items-center gap-2 text-[10px] font-black text-slate-500 bg-slate-50 px-4 py-2 rounded-xl uppercase tracking-widest">
                    <div className={cn("w-2 h-2 rounded-full", i === 0 ? "bg-emerald-500" : i === 1 ? "bg-amber-500" : "bg-rose-500")} /> {label}
                  </span>
                ))}
              </div>
            </div>
            <div className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 800 }} 
                    dy={15}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ 
                      borderRadius: '24px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                      fontSize: '12px',
                      fontWeight: '800',
                      padding: '16px'
                    }}
                  />
                  <Bar 
                    dataKey="value" 
                    radius={[16, 16, 16, 16]} 
                    barSize={80}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions / Alerts */}
        <div className="bg-slate-950 p-10 rounded-[3rem] text-white overflow-hidden relative shadow-2xl">
          <div className="absolute top-0 right-0 p-10 opacity-5">
            <ShieldAlert className="w-64 h-64" />
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-brand-900/20 to-transparent" />
          
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="text-xl font-extrabold tracking-tight">Critical Alerts</h3>
            </div>
            <p className="text-slate-500 text-sm mb-10 font-medium">System identified 3 urgent cases requiring immediate intervention.</p>
            
            <div className="space-y-5 flex-grow">
              {farmers.filter(f => f.risk.risk90d > 80).slice(0, 3).map(f => (
                <div key={f.id} className="p-5 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all cursor-pointer group hover:border-brand-500/50" onClick={() => onSelectFarmer(f.id)}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-extrabold group-hover:text-brand-400 transition-colors">{f.name}</span>
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em]">{f.risk.risk90d}% RISK</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>{f.crop}</span>
                    <div className="w-1 h-1 rounded-full bg-slate-700" />
                    <span>{f.location.split(',')[0]}</span>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-10 w-full py-5 bg-brand-600 hover:bg-brand-700 rounded-2xl font-extrabold transition-all flex items-center justify-center gap-3 shadow-xl shadow-brand-900/40">
              View All Alerts
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Farmer Table Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 card-shadow overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Active Portfolio</h3>
            <p className="text-sm text-slate-400">Detailed view of all registered farmers</p>
          </div>
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, crop, or location..." 
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-[0.15em] font-black">
                <th className="px-8 py-5">Farmer Profile</th>
                <th className="px-8 py-5">Region</th>
                <th className="px-8 py-5">Crop</th>
                <th className="px-8 py-5">Exposure</th>
                <th className="px-8 py-5">90d Risk</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {farmers
                .filter((farmer) => 
                  searchTerm === '' || 
                  farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  farmer.crop.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  farmer.location.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((farmer) => (
                <tr 
                  key={farmer.id} 
                  className="hover:bg-slate-50/80 transition-all cursor-pointer group"
                  onClick={() => onSelectFarmer(farmer.id)}
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-bold group-hover:bg-brand-100 group-hover:text-brand-600 transition-colors">
                        {farmer.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-brand-700 transition-colors">{farmer.name}</div>
                        <div className="text-[11px] text-slate-500 truncate w-40">{farmer.email}</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID: AGRI-{farmer.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {farmer.location}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200">
                      {farmer.crop}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-bold text-slate-900">₹{farmer.loan_amount.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Disbursed: {new Date(farmer.disbursement_date).toLocaleDateString()}</div>
                  </td>
                  <td className="px-8 py-6">
                    <RiskBadge value={farmer.risk.risk90d} />
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
