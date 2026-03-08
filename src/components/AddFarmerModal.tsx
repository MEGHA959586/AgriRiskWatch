import React, { useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';

export const AddFarmerModal = ({ isOpen, onClose, onAdd }: { isOpen: boolean, onClose: () => void, onAdd: (farmer: any) => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    crop: 'Tomato',
    loan_amount: '',
    disbursement_date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          loan_amount: Number(formData.loan_amount)
        })
      });
      const newFarmer = await res.json();
      onAdd(newFarmer);
      onClose();
      setFormData({
        name: '',
        email: '',
        location: '',
        crop: 'Tomato',
        loan_amount: '',
        disbursement_date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error("Error adding farmer:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-lg max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden overflow-y-auto"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Register New Farmer</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
              placeholder="e.g. Rajesh Kumar"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              required
              type="email" 
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
              placeholder="e.g. rajesh@email.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location</label>
            <input 
              required
              type="text" 
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
              placeholder="e.g. Pune, Maharashtra"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Crop</label>
              <select 
                value={formData.crop}
                onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all appearance-none"
              >
                <option>Tomato</option>
                <option>Wheat</option>
                <option>Cotton</option>
                <option>Rice</option>
                <option>Onion</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loan Amount (₹)</label>
              <input 
                required
                type="number" 
                value={formData.loan_amount}
                onChange={(e) => setFormData({ ...formData, loan_amount: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                placeholder="100000"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Disbursement Date</label>
            <input 
              required
              type="date" 
              value={formData.disbursement_date}
              onChange={(e) => setFormData({ ...formData, disbursement_date: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-brand-600 text-white py-5 rounded-[1.5rem] font-bold hover:bg-brand-700 transition-all shadow-xl shadow-brand-100 mt-4"
          >
            Register & Activate
          </button>
        </form>
      </motion.div>
    </div>
  );
};
