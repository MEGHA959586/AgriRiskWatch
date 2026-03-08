import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  IndianRupee, 
  AlertTriangle, 
  TrendingDown, 
  Search, 
  Loader2 
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Farmer } from '../types';
import { RiskBadge } from './RiskBadge';
import { StatCard } from './StatCard';

export const PortfolioView = ({ onSelectFarmer, onAddFarmer }: { onSelectFarmer: (id: number) => void, onAddFarmer: () => void }) => {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const res = await fetch('/api/farmers');
        const data = await res.json();
        setFarmers(data);
      } catch (error) {
        console.error("Error fetching farmers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFarmers();
  }, []);

  const totalDisbursed = farmers.reduce((acc, f) => acc + f.loan_amount, 0);
  const atRiskAmount = farmers.filter(f => f.risk.risk90d > 70).reduce((acc, f) => acc + f.loan_amount, 0);

  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.crop.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Loan Portfolio</h2>
          <p className="text-slate-500 mt-1 font-medium">Comprehensive management of active disbursements and exposure.</p>
        </div>
        <button 
          onClick={onAddFarmer}
          className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all shadow-2xl shadow-brand-200 flex items-center gap-2 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          New Disbursement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard 
          title="Total Portfolio Value" 
          value={`₹${(totalDisbursed / 100000).toFixed(2)}L`} 
          subValue={`${farmers.length} active loans`} 
          icon={IndianRupee} 
          color="bg-brand-50 text-brand-600"
        />
        <StatCard 
          title="At Risk Exposure" 
          value={`₹${(atRiskAmount / 100000).toFixed(2)}L`} 
          subValue={`${((atRiskAmount / totalDisbursed) * 100).toFixed(1)}% of total`} 
          icon={AlertTriangle} 
          color="bg-rose-50 text-rose-600"
        />
        <StatCard 
          title="Avg. Portfolio Risk" 
          value={`${(farmers.reduce((acc, f) => acc + f.risk.risk90d, 0) / farmers.length).toFixed(1)}%`} 
          subValue="90-day forecast avg" 
          icon={TrendingDown} 
          color="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-200/60 card-shadow-lg overflow-hidden">
        <div className="p-10 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative max-w-md w-full">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Filter portfolio..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-widest">Export CSV</button>
            <button className="px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-widest">Filters</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black">
                <th className="px-10 py-6">Farmer Profile</th>
                <th className="px-10 py-6">Region</th>
                <th className="px-10 py-6">Crop</th>
                <th className="px-10 py-6">Exposure</th>
                <th className="px-10 py-6">90d Risk</th>
                <th className="px-10 py-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFarmers.map((farmer) => (
                <tr 
                  key={farmer.id} 
                  className="hover:bg-slate-50/80 transition-all cursor-pointer group"
                  onClick={() => onSelectFarmer(farmer.id)}
                >
                  <td className="px-10 py-7">
                    <div className="font-extrabold text-slate-900 group-hover:text-brand-700 transition-colors">{farmer.name}</div>
                    <div className="text-[11px] text-slate-500 truncate w-40">{farmer.email}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">#AGRI-{farmer.id}</div>
                  </td>
                  <td className="px-10 py-7 text-sm text-slate-600 font-bold">{farmer.location}</td>
                  <td className="px-10 py-7">
                    <span className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-200">
                      {farmer.crop}
                    </span>
                  </td>
                  <td className="px-10 py-7 font-extrabold text-slate-900">₹{farmer.loan_amount.toLocaleString()}</td>
                  <td className="px-10 py-7">
                    <RiskBadge value={farmer.risk.risk90d} />
                  </td>
                  <td className="px-10 py-7 text-right">
                    <button className="text-brand-600 font-black text-[10px] hover:underline uppercase tracking-[0.2em]">View Dossier</button>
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
