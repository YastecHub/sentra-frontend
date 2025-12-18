
import React, { useState } from 'react';
import { AppView } from './types';
import LandingView from './views/LandingView';
import HealthView from './views/HealthView';
import VisionView from './views/VisionView';
import { Heart, Eye, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.LANDING);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case AppView.HEALTH:
        return <HealthView onBack={() => setCurrentView(AppView.LANDING)} />;
      case AppView.VISION:
        return <VisionView onBack={() => setCurrentView(AppView.LANDING)} />;
      default:
        return <LandingView onSelectView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Demo Mode Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 text-center text-sm font-bold">
        🏆 TOS HACKATHON 2024 DEMO - Works Offline with Mock Data ✅
      </div>
      
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <button 
          onClick={() => setCurrentView(AppView.LANDING)}
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:scale-105 transition-transform">
            S
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">SENTRA</span>
        </button>

        <nav className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => setCurrentView(AppView.HEALTH)}
            className={`flex items-center gap-2 font-medium transition-colors ${currentView === AppView.HEALTH ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
          >
            <Heart size={18} /> Sentra Health
          </button>
          <button 
            onClick={() => setCurrentView(AppView.VISION)}
            className={`flex items-center gap-2 font-medium transition-colors ${currentView === AppView.VISION ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
          >
            <Eye size={18} /> Sentra Vision
          </button>
        </nav>

        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label="Toggle Menu"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden" onClick={() => setIsSidebarOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-white shadow-2xl p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Menu</h2>
            <button 
              onClick={() => { setCurrentView(AppView.HEALTH); setIsSidebarOpen(false); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 text-slate-800 font-semibold"
            >
              <Heart className="text-rose-500" /> Sentra Health
            </button>
            <button 
              onClick={() => { setCurrentView(AppView.VISION); setIsSidebarOpen(false); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 text-slate-800 font-semibold"
            >
              <Eye className="text-indigo-500" /> Sentra Vision
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col relative overflow-auto">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
