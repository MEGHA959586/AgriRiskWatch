import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  Bell, 
  Search, 
  Menu, 
  ShieldCheck, 
  Briefcase, 
  Activity,
  LogOut,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Import Modular Components
import { Dashboard } from './components/Dashboard';
import { PortfolioView } from './components/PortfolioView';
import { HealthView } from './components/HealthView';
import { FarmerDetail } from './components/FarmerDetail';
import { AddFarmerModal } from './components/AddFarmerModal';
import { Login } from './components/Login';
import { SearchBar } from './components/SearchBar';
import { InterventionPanel } from './components/InterventionPanel';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [selectedFarmerId, setSelectedFarmerId] = useState<number | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'portfolio' | 'health' | 'reports' | 'settings' | 'detail' | 'log-intervention'>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleLogin = (userData: any) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('dashboard');
    setSelectedFarmerId(null);
  };

  const handleNavigate = (view: any) => {
    setCurrentView(view);
    setSelectedFarmerId(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-mesh overflow-hidden font-sans">
      {/* Modal rendered at root level for proper z-index */}
      <AddFarmerModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={() => setRefreshKey(prev => prev + 1)} 
      />

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarCollapsed ? 100 : 320 }}
        className="bg-white border-r border-slate-200/60 flex flex-col relative z-50 shadow-2xl shadow-slate-200/50"
      >
        <div className="p-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-xl shadow-brand-200 shrink-0">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-black text-2xl tracking-tighter text-slate-900"
              >
                AgriRisk<span className="text-brand-600">Watch</span>
              </motion.div>
            )}
          </div>
        </div>

        <nav className="flex-grow px-4 space-y-3">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'portfolio', icon: Briefcase, label: 'Portfolio' },
            { id: 'health', icon: Activity, label: 'Health Analysis' },
            { id: 'reports', icon: FileText, label: 'Reports' },
            { id: 'settings', icon: Settings, label: 'Settings' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group",
                currentView === item.id 
                  ? "sidebar-item-active" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon className={cn("w-6 h-6", currentView === item.id ? "text-white" : "group-hover:scale-110 transition-transform")} />
              {!isSidebarCollapsed && <span className="font-extrabold text-sm tracking-tight">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full flex items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 transition-all"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto relative">
        {/* Top Header */}
        <header className="sticky top-0 z-40 glass px-12 py-6 flex items-center justify-between">
          <div className="flex items-center gap-8 flex-grow">
            <SearchBar onSelectFarmer={(farmerId) => {
              setSelectedFarmerId(farmerId);
              setCurrentView('detail');
            }} />
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Operational</span>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center relative cursor-pointer hover:bg-slate-200 transition-colors">
              <Bell className="w-5 h-5 text-slate-600" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-bold text-white">3</div>
            </div>
            <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-extrabold text-slate-900 leading-none">{user?.name || 'Officer'}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Senior Underwriter</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-brand-100 border-2 border-white shadow-sm overflow-hidden">
                <img src="https://picsum.photos/seed/user/100/100" alt="avatar" />
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="p-12 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {currentView === 'dashboard' && (
              <motion.div key={`dashboard-${refreshKey}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <Dashboard 
                  onSelectFarmer={(id) => {
                    setSelectedFarmerId(id);
                    setCurrentView('detail');
                  }} 
                  onAddFarmer={() => setIsAddModalOpen(true)}
                />
              </motion.div>
            )}
            {currentView === 'portfolio' && (
              <motion.div key="portfolio" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <PortfolioView 
                  onSelectFarmer={(id) => {
                    setSelectedFarmerId(id);
                    setCurrentView('detail');
                  }}
                  onAddFarmer={() => setIsAddModalOpen(true)}
                />
              </motion.div>
            )}
            {currentView === 'health' && (
              <motion.div key="health" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <HealthView />
              </motion.div>
            )}
            {currentView === 'detail' && selectedFarmerId && (
              <motion.div key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <FarmerDetail 
                  id={selectedFarmerId}
                  onBack={() => setCurrentView('dashboard')}
                  onLogIntervention={() => setCurrentView('log-intervention')}
                />
              </motion.div>
            )}
            
            {currentView === 'log-intervention' && selectedFarmerId && (
              <motion.div key="log-intervention" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <div className="space-y-10">
                  <div className="flex items-center gap-8">
                    <button 
                      onClick={() => setCurrentView('detail')}
                      className="p-5 bg-white border border-slate-200 rounded-[2rem] text-slate-600 hover:bg-slate-50 transition-all shadow-sm group"
                    >
                      <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                      <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Log Intervention & Notifications</h2>
                      <p className="text-slate-500 mt-2">Track all interventions and send notifications to farmers</p>
                    </div>
                  </div>
                  <InterventionPanel
                    farmerId={selectedFarmerId}
                    farmerName=""
                    farmerEmail=""
                    farmerCrop=""
                  />
                </div>
              </motion.div>
            )}
            
            {currentView === 'reports' && (
              <motion.div key="reports" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <ReportsView />
              </motion.div>
            )}
            {currentView === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
                <SettingsView />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
