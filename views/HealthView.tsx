
import React, { useState, useRef, useEffect } from 'react';
import { HealthMessage, DiagnosticReport, StructuredFacts } from '../types';
import { sentraAPI, handleAPIRequest } from '../services/sentraAPI';
import { Send, Image as ImageIcon, Mic, AlertCircle, CheckCircle2, FileText, ArrowLeft, Loader2, Stethoscope, Activity, User, Clock, Trash2 } from 'lucide-react';

interface HealthViewProps {
  onBack: () => void;
}

const HealthView: React.FC<HealthViewProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<HealthMessage[]>([
    { role: 'assistant', content: "Welcome to Sentra Health Clinical Portal. I am ready for multimodal intake. Please describe your symptoms or provide clinical history. You may also upload relevant images.", type: 'text' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [currentFacts, setCurrentFacts] = useState<StructuredFacts | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText && attachedImages.length === 0) return;

    const userMessage: HealthMessage = {
      role: 'user',
      content: inputText,
      type: attachedImages.length > 0 ? 'image' : 'text',
      data: attachedImages
    };

    setMessages(prev => [...prev, userMessage]);
    const promptText = inputText;
    const imagesToUpload = [...attachedImages];
    
    setInputText('');
    setAttachedImages([]);
    setIsLoading(true);

    const result = await handleAPIRequest(async () => {
      // First, process voice input to extract symptoms
      const voiceResponse = await sentraAPI.processVoiceInput(promptText, { age: 30, sex: 'unknown' });
      
      if (voiceResponse.success && voiceResponse.data) {
        const extractedData = voiceResponse.data.structuredData || { symptoms: [promptText] };
        
        // Then analyze symptoms
        const analysisResponse = await sentraAPI.analyzeSymptoms(
          extractedData.symptoms || [promptText],
          {
            duration: extractedData.duration,
            severity: extractedData.severity,
            age: 30,
            sex: 'unknown'
          }
        );

        if (analysisResponse.success && analysisResponse.data) {
          const facts = {
            symptoms: extractedData.symptoms || [promptText],
            duration: extractedData.duration || 'Unknown',
            severity: extractedData.severity || 'Unknown',
            age: 30,
            sex: 'unknown',
            riskFactors: [],
            redFlags: []
          };

          setCurrentFacts(facts);

          const report = {
            differentialDiagnosis: (analysisResponse.data.conditions || []).map((c: any) => ({
              condition: c.name || c.condition,
              probability: (c.probability || 0) / 100,
              reasoning: c.reasoning || `Confidence: ${c.confidence || 0}%`
            })),
            riskLevel: (analysisResponse.data.riskLevel || 'LOW').toUpperCase(),
            suggestedNextSteps: analysisResponse.data.recommendations || [],
            clinicianNotes: analysisResponse.data.explanation || 'Analysis completed'
          };

          const assistantMessage: HealthMessage = {
            role: 'assistant',
            content: "Clinical reasoning complete. Review the differential ranking and facts below.",
            type: 'report',
            data: report,
            facts: facts
          };
          setMessages(prev => [...prev, assistantMessage]);
          return report;
        }
      }
      throw new Error('Analysis failed');
    });

    if (!result.success) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: result.error || "System error during clinical reasoning. Please retry or consult a physician immediately.",
        type: 'text'
      }]);
    }
    
    setIsLoading(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
      {/* Main Interaction Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Stethoscope size={20} className="text-rose-500" />
                MULTIMODAL INTAKE
              </h2>
              <div className="flex items-center gap-1.5 text-[10px] text-rose-600 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
                Reasoning Active
              </div>
            </div>
          </div>
          <button className="md:hidden p-2 text-slate-400" onClick={() => setCurrentFacts(null)}>
            <Activity size={20} />
          </button>
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
              <div className={`max-w-[90%] md:max-w-[80%] rounded-3xl p-6 ${
                msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none shadow-xl shadow-slate-200' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
              }`}>
                {msg.type === 'image' && msg.data && (
                  <div className="flex gap-3 mb-4 flex-wrap">
                    {msg.data.map((img: string, i: number) => (
                      <div key={i} className="relative group">
                        <img src={img} alt="Intake data" className="w-32 h-32 object-cover rounded-2xl border-2 border-slate-100 group-hover:border-rose-300 transition-colors" />
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-lg leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                {msg.type === 'report' && msg.data && (
                  <div className="mt-8">
                    <ReportCard report={msg.data} />
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 rounded-tl-none flex items-center gap-4 text-slate-500 shadow-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce delay-0" />
                  <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-rose-300 rounded-full animate-bounce delay-200" />
                </div>
                <span className="font-bold text-sm tracking-tight uppercase">Clinical Reasoning...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="bg-white border-t border-slate-100 p-6">
          <div className="max-w-4xl mx-auto">
            {attachedImages.length > 0 && (
              <div className="flex gap-3 mb-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 overflow-x-auto">
                {attachedImages.map((img, i) => (
                  <div key={i} className="relative shrink-0 w-20 h-20">
                    <img src={img} className="w-full h-full object-cover rounded-xl shadow-sm" />
                    <button 
                      onClick={() => setAttachedImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1 shadow-md hover:bg-rose-700 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-3 items-center">
              <label className="p-4 bg-slate-100 hover:bg-rose-50 rounded-2xl cursor-pointer text-slate-500 hover:text-rose-600 transition-all active:scale-95">
                <ImageIcon size={24} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
              <button className="p-4 bg-slate-100 hover:bg-indigo-50 rounded-2xl text-slate-500 hover:text-indigo-600 transition-all active:scale-95">
                <Mic size={24} />
              </button>
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type symptoms or clinical notes..."
                className="flex-1 bg-slate-50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-rose-100 focus:ring-4 focus:ring-rose-50 outline-none transition-all text-lg"
              />
              <button 
                onClick={handleSend}
                disabled={(!inputText && attachedImages.length === 0) || isLoading}
                className="p-5 bg-rose-600 text-white rounded-2xl hover:bg-rose-700 disabled:opacity-50 disabled:bg-slate-300 transition-all shadow-lg shadow-rose-200 active:scale-95"
              >
                <Send size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Clinical Data Panel (Desktop Side, Mobile Hidden) */}
      <aside className="w-full md:w-96 bg-white border-l border-slate-100 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-black text-slate-900 flex items-center gap-2 tracking-tight">
            <Activity size={18} className="text-rose-500" />
            STRUCTURED FACTS
          </h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time Clinical Extraction</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {currentFacts ? (
            <>
              <FactSection icon={<User size={14}/>} title="Demographics" content={`${currentFacts.age || 'Unknown'} yr, ${currentFacts.sex || 'Unknown'}`} />
              <FactSection icon={<Clock size={14}/>} title="Onset / Duration" content={currentFacts.duration} />
              <FactSection icon={<Activity size={14}/>} title="Intensity" content={currentFacts.severity} />
              
              <div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-rose-500 rounded-full"></div> Symptoms
                </h4>
                <div className="flex flex-wrap gap-2">
                  {currentFacts.symptoms.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 bg-rose-50 text-rose-700 text-xs font-bold rounded-lg border border-rose-100">{s}</span>
                  ))}
                </div>
              </div>

              {currentFacts.redFlags.length > 0 && (
                <div className="p-4 bg-rose-600 rounded-2xl text-white shadow-lg shadow-rose-200">
                  <h4 className="text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                    <AlertCircle size={14} /> Red Flags
                  </h4>
                  <ul className="text-sm space-y-1 font-medium">
                    {currentFacts.redFlags.map((flag, i) => <li key={i}>• {flag}</li>)}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Activity size={32} className="text-slate-300" />
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">No facts extracted yet</p>
              <p className="text-xs text-slate-400 mt-2 px-6">Provide symptoms via text or voice to populate the clinical representation layer.</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

const FactSection: React.FC<{ icon: React.ReactNode, title: string, content: string }> = ({ icon, title, content }) => (
  <div className="group">
    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-2 group-hover:text-rose-500 transition-colors">
      {icon} {title}
    </h4>
    <p className="text-sm font-bold text-slate-700">{content || 'Not Specified'}</p>
  </div>
);

const ReportCard: React.FC<{ report: DiagnosticReport }> = ({ report }) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-rose-600 text-white border-transparent';
      case 'HIGH': return 'bg-orange-500 text-white border-transparent';
      case 'MODERATE': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="bg-slate-50 rounded-[2rem] border-2 border-slate-100 overflow-hidden shadow-inner p-1">
      <div className={`p-4 rounded-[1.8rem] flex items-center justify-between shadow-sm mb-4 border ${getRiskColor(report.riskLevel)}`}>
        <div className="flex items-center gap-3">
          <AlertCircle size={20} />
          <span className="font-black tracking-tighter text-sm uppercase">Clinical Risk: {report.riskLevel}</span>
        </div>
        <div className="text-[10px] font-bold opacity-80">Ref: SENTRA-V1.2</div>
      </div>

      <div className="p-6 space-y-8">
        <div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Differential Diagnosis Ranking</h4>
          <div className="space-y-4">
            {report.differentialDiagnosis.map((d, i) => (
              <div key={i} className="group">
                <div className="flex justify-between items-end mb-2">
                  <div className="font-black text-slate-800 tracking-tight">{d.condition}</div>
                  <div className="text-xs font-black text-rose-600">{(d.probability * 100).toFixed(0)}%</div>
                </div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-rose-500 transition-all duration-1000 ease-out rounded-full shadow-sm"
                    style={{ width: `${d.probability * 100}%` }}
                  />
                </div>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">{d.reasoning}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Actionable Next Steps</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {report.suggestedNextSteps.map((step, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl text-xs font-bold text-slate-600 shadow-sm">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                {step}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <FileText size={14} className="text-rose-400" /> Digital Clinician Note
          </h4>
          <p className="text-sm text-slate-600 italic leading-relaxed font-serif">"{report.clinicianNotes}"</p>
        </div>
      </div>
    </div>
  );
};

export default HealthView;
