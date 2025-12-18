
import React from 'react';
import { AppView } from '../types';
import { Heart, Eye, ArrowRight, ShieldCheck, Accessibility, Sparkles } from 'lucide-react';
import BackendTest from '../components/BackendTest';

interface LandingViewProps {
  onSelectView: (view: AppView) => void;
}

const LandingView: React.FC<LandingViewProps> = ({ onSelectView }) => {
  return (
    <div className="flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full">
      <div className="mt-12 mb-16 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-widest mb-4">
          <Sparkles size={12} /> Intelligence & Accessibility
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight">
          SENTRA<span className="text-indigo-600">.</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Empowering human potential through multimodal AI. Clinical-grade diagnostics and real-time vision narration in one seamless ecosystem.
        </p>
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span>Demo Ready</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
            <span>AI Powered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
            <span>Offline Mode</span>
          </div>
        </div>
        
        {/* Hackathon Badge */}
        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full text-sm font-bold shadow-lg">
          <span className="text-yellow-300">🏆</span>
          TOS Innovation Hackathon 2024 - SDG 3 & 10
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-10 flex-1">
        {/* Sentra Health Card - Clinical Focus */}
        <div 
          onClick={() => onSelectView(AppView.HEALTH)}
          className="group relative bg-white rounded-[2.5rem] p-10 border-2 border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-rose-200 transition-all cursor-pointer flex flex-col overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-[5rem] -mr-8 -mt-8 group-hover:bg-rose-100 transition-colors" />
          
          <div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg shadow-rose-200 group-hover:scale-110 transition-transform">
            <Heart size={32} fill="white" />
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-4">Sentra Health</h2>
          <p className="text-slate-500 text-lg mb-8 flex-1 leading-relaxed">
            Clinical reasoning engine for complex diagnostics. Upload symptoms, images of wounds, or voice history to receive evidence-based differential diagnosis ranking and risk assessment.
          </p>
          
          <div className="space-y-3 mb-10">
            <div className="flex items-center gap-3 text-slate-600 font-medium">
              <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center"><ShieldCheck size={14} /></div>
              Multimodal Clinical Intake
            </div>
            <div className="flex items-center gap-3 text-slate-600 font-medium">
              <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center"><ShieldCheck size={14} /></div>
              Probabilistic Risk Scoring
            </div>
          </div>

          <button className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 group-hover:bg-rose-600 transition-all transform group-hover:translate-y-[-2px]">
            Launch Portal <ArrowRight size={20} />
          </button>
        </div>

        {/* Sentra Vision Card - Accessibility Focus */}
        <div 
          onClick={() => onSelectView(AppView.VISION)}
          className="group relative bg-slate-900 rounded-[2.5rem] p-10 border-2 border-slate-800 shadow-2xl hover:border-indigo-500 transition-all cursor-pointer flex flex-col overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-900/30 rounded-bl-[5rem] -mr-8 -mt-8 group-hover:bg-indigo-800/50 transition-colors" />
          
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-900 mb-8 shadow-lg group-hover:scale-110 transition-transform">
            <Eye size={32} />
          </div>
          
          <h2 className="text-3xl font-black text-white mb-4">Sentra Vision</h2>
          <p className="text-slate-400 text-lg mb-8 flex-1 leading-relaxed">
            High-contrast, audio-first scene perception. Designed specifically for the visually impaired to navigate safely with real-time hazard detection and OCR text reading.
          </p>
          
          <div className="space-y-3 mb-10">
            <div className="flex items-center gap-3 text-slate-300 font-medium">
              <div className="w-6 h-6 rounded-full bg-indigo-900 text-indigo-400 flex items-center justify-center"><Accessibility size={14} /></div>
              Hands-free Audio Narration
            </div>
            <div className="flex items-center gap-3 text-slate-300 font-medium">
              <div className="w-6 h-6 rounded-full bg-indigo-900 text-indigo-400 flex items-center justify-center"><Accessibility size={14} /></div>
              Real-time Hazard Alerts
            </div>
          </div>

          <button className="w-full bg-white text-slate-900 py-5 rounded-2xl font-bold flex items-center justify-center gap-3 group-hover:bg-indigo-500 group-hover:text-white transition-all transform group-hover:translate-y-[-2px]">
            Start Assistant <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <div className="mt-16">
        <BackendTest />
      </div>

      <footer className="mt-16 py-10 text-center border-t border-slate-100 text-slate-400 text-sm font-medium">
        <div className="mb-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold">
            ✅ HACKATHON READY - Works with Mock Data
          </span>
        </div>
        SENTRA AI &copy; 2024 • TOS Innovation Hackathon • Empowering Human Potential
      </footer>
    </div>
  );
};

export default LandingView;
