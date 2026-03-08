import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Sprout, 
  CloudSun, 
  ArrowUpRight, 
  BarChart3, 
  AlertCircle, 
  Newspaper, 
  ShieldAlert, 
  Loader2, 
  TrendingDown, 
  FileText 
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { Farmer } from '../types';
import { RiskBadge } from './RiskBadge';
import { InterventionPanel } from './InterventionPanel';

export const FarmerDetail = ({ id, onBack, onLogIntervention }: { id: number, onBack: () => void, onLogIntervention?: () => void }) => {
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<any[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const farmerRes = await fetch(`/api/farmers/${id}`);
        const farmerData = await farmerRes.json();
        setFarmer(farmerData);
        
        // News endpoint not available yet - commented out
        // const newsRes = await fetch(`http://localhost:5000/api/news?region=${farmerData.location || ''}`);
        // const newsData = await newsRes.json();
        // setNews(newsData);
      } catch (error) {
        console.error("Error fetching detail:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const generateAiInsight = async () => {
    if (!farmer) return;
    setIsAiLoading(true);
    try {
      const res = await fetch(`/api/ai/summary/${id}`);
      const data = await res.json();
      setAiInsight(data.summary);
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  if (loading || !farmer) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in slide-in-from-right duration-1000">
      {/* Detail Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex items-center gap-8">
          <button 
            onClick={onBack}
            className="p-5 bg-white border border-slate-200 rounded-[2rem] text-slate-600 hover:bg-slate-50 transition-all shadow-sm group"
          >
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-4 mb-2">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">{farmer.name}</h2>
              <RiskBadge value={farmer.risk.risk90d} />
            </div>
            <div className="text-sm text-slate-500 mb-1">{farmer.email}</div>
            <div className="flex items-center gap-4 text-slate-500 font-bold text-xs uppercase tracking-widest">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-500" />
                {farmer.location}
              </div>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <div className="flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-brand-500" />
                {farmer.crop} Specialist
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="px-8 py-4 bg-white border border-slate-200 rounded-2xl font-extrabold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            Edit Profile
          </button>
          <button 
            onClick={onLogIntervention}
            className="px-8 py-4 bg-brand-600 text-white rounded-2xl font-extrabold hover:bg-brand-700 transition-all shadow-2xl shadow-brand-100">
            Log Intervention
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Risk Breakdown */}
        <div className="lg:col-span-2 space-y-10">
          {/* Risk Metrics Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                  <CloudSun className="w-6 h-6 text-brand-600" />
                  Environmental Risk
                </h3>
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5 text-brand-600" />
                </div>
              </div>
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3">
                    <span className="text-slate-400">Weather Volatility</span>
                    <span className="text-slate-900">{farmer.risk.weatherRisk}%</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${farmer.risk.weatherRisk}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={cn("h-full rounded-full", farmer.risk.weatherRisk > 70 ? "bg-rose-500" : "bg-brand-500")}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3">
                    <span className="text-slate-400">Market Price Stability</span>
                    <span className="text-slate-900">{farmer.risk.priceRisk}%</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${farmer.risk.priceRisk}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                      className={cn("h-full rounded-full", farmer.risk.priceRisk > 70 ? "bg-rose-500" : "bg-brand-500")}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
              <h3 className="text-xl font-extrabold text-slate-900 mb-8 flex items-center gap-3 tracking-tight">
                <BarChart3 className="w-6 h-6 text-brand-600" />
                Financial Forecast
              </h3>
              <div className="grid grid-cols-3 gap-6">
                {[
                  { label: '30 Days', value: farmer.risk.risk30d },
                  { label: '60 Days', value: farmer.risk.risk60d },
                  { label: '90 Days', value: farmer.risk.risk90d, highlight: true }
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{item.label}</p>
                    <p className={cn("text-2xl font-black tracking-tighter", item.highlight ? "text-brand-600" : "text-slate-900")}>{item.value}%</p>
                  </div>
                ))}
              </div>
              <div className="mt-10 pt-8 border-t border-slate-100">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Risk profile is trending <span className="text-rose-500 font-extrabold">upward</span> due to predicted monsoon delays in the {farmer.location.split(',')[0]} region. Immediate monitoring recommended.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* News Section */}
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                <Newspaper className="w-7 h-7 text-brand-600" />
                Regional Intelligence
              </h3>
              <div className="flex items-center gap-2 px-4 py-2 bg-brand-50 text-brand-600 rounded-xl">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest">Live Updates</span>
              </div>
            </div>
            <div className="space-y-8">
              {news.map((item, idx) => (
                <div key={idx} className="flex gap-8 group cursor-pointer">
                  <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex-shrink-0 flex items-center justify-center overflow-hidden shadow-sm">
                    <img src={`https://picsum.photos/seed/${idx + 10}/300/300`} alt="news" className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={cn("text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg", item.sentiment === 'negative' ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600")}>
                        {item.sentiment}
                      </span>
                      <div className="w-1 h-1 rounded-full bg-slate-300" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">2 HOURS AGO</span>
                    </div>
                    <h4 className="text-lg font-extrabold text-slate-900 group-hover:text-brand-600 transition-colors leading-tight mb-2">{item.headline}</h4>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2 font-medium leading-relaxed">{item.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Insights & Loan Details */}
        <div className="space-y-10">
          {/* AI Insight Card */}
          <div className="bg-slate-950 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <ShieldAlert className="w-48 h-48" />
            </div>
            <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-brand-900/20 to-transparent" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-900/50">
                  <ShieldAlert className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-extrabold tracking-tight uppercase tracking-widest">AgriRisk AI Insight</span>
              </div>
              
              {!aiInsight ? (
                <div className="space-y-6">
                  <p className="text-slate-400 text-sm leading-relaxed font-medium">
                    Our neural engine is ready to analyze {farmer.name}'s profile against real-time climate and market data.
                  </p>
                  <button 
                    onClick={generateAiInsight}
                    disabled={isAiLoading}
                    className="w-full py-5 bg-brand-600 text-white rounded-2xl font-extrabold hover:bg-brand-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-brand-900/40"
                  >
                    {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <TrendingDown className="w-5 h-5" />}
                    Generate Strategy
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                    {aiInsight}
                  </div>
                  <button 
                    onClick={() => setAiInsight('')}
                    className="text-xs font-black text-brand-400 hover:text-white transition-colors uppercase tracking-widest"
                  >
                    Regenerate Analysis
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Loan Details Card - only show if amount provided */}
          {farmer.loan_amount && (
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200/60 card-shadow-lg">
              <h3 className="text-xl font-extrabold text-slate-900 mb-8 tracking-tight">Loan Parameters</h3>
              <div className="space-y-6">
                {[
                  { label: 'Principal Amount', value: `₹${farmer.loan_amount.toLocaleString()}` },
                  { label: 'Interest Rate', value: farmer.interest_rate || '14.5% p.a.' },
                  { label: 'Tenure', value: farmer.tenure || '12 Months' },
                  { label: 'Next Repayment', value: farmer.next_repayment || 'TBD', highlight: true }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0">
                    <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">{item.label}</span>
                    <span className={cn("text-sm font-extrabold", item.highlight ? "text-brand-600" : "text-slate-900")}>{item.value}</span>
                  </div>
                ))}
              </div>
              <button className="w-full mt-8 py-4 bg-slate-50 text-slate-600 rounded-2xl font-extrabold hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
                <FileText className="w-5 h-5" />
                View Documents
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Intervention Panel - Full Width Below Grid */}
      <InterventionPanel
        farmerId={farmer.id}
        farmerName={farmer.name}
        farmerEmail={farmer.email}
        farmerCrop={farmer.crop}
      />
    </div>
  );
};
