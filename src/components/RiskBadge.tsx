import React from 'react';
import { cn } from '../lib/utils';

export const RiskBadge = ({ value }: { value: number }) => {
  let color = "bg-emerald-50 text-emerald-700 border-emerald-100";
  let label = "Low Risk";
  
  if (value > 70) {
    color = "bg-rose-50 text-rose-700 border-rose-100";
    label = "High Risk";
  } else if (value >= 30) {
    color = "bg-amber-50 text-amber-700 border-amber-100";
    label = "Medium Risk";
  }
  
  return (
    <div className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border", color)}>
      <div className={cn("w-1.5 h-1.5 rounded-full", value > 70 ? "bg-rose-500" : value >= 30 ? "bg-amber-500" : "bg-emerald-500")} />
      {value}% {label}
    </div>
  );
};
