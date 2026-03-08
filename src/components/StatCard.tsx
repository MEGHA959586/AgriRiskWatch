import React from 'react';
import { cn } from '../lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({ title, value, subValue, icon: Icon, trend, trendValue, color }: any) => (
  <div className="bg-white p-7 rounded-[2rem] border border-slate-200/60 card-shadow group hover:border-brand-300 transition-all duration-500 hover:-translate-y-1">
    <div className="flex justify-between items-start mb-6">
      <div className={cn("p-4 rounded-2xl shadow-sm", color)}>
        <Icon className="w-6 h-6" />
      </div>
      {trend && (
        <div className={cn("flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider", trend === 'up' ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600")}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trendValue}
        </div>
      )}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.1em] mb-1">{title}</p>
      <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
      <div className="flex items-center gap-2 mt-2">
        <div className="w-1 h-1 rounded-full bg-slate-300" />
        <p className="text-xs font-medium text-slate-400">{subValue}</p>
      </div>
    </div>
  </div>
);
