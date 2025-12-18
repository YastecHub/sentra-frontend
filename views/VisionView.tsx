
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sentraAPI, handleAPIRequest } from '../services/sentraAPI';
import { ArrowLeft, Volume2, VolumeX, Camera, AlertTriangle, Info, Loader2, Play, Square, Eye, Search, Type } from 'lucide-react';

interface VisionViewProps {
  onBack: () => void;
}

const VisionView: React.FC<VisionViewProps> = ({ onBack }) => {
  const [isActive, setIsActive] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<any>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [mode, setMode] = useState<'passive' | 'active' | 'ocr'>('passive');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        speak("Vision assistant active. High contrast interface enabled. Current mode is passive environment monitoring.");
      }
    } catch (err) {
      console.error("Camera Error:", err);
      speak("Error accessing camera. Please ensure permissions are granted.");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setIsActive(false);
    setLastAnalysis(null);
    window.speechSynthesis.cancel();
  };

  const speak = useCallback((text: string) => {
    if (isMuted) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1; // Slightly faster for efficiency
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  const runAnalysis = useCallback(async (customMode?: 'passive' | 'active' | 'ocr') => {
    if (!videoRef.current || !canvasRef.current || isAnalyzing) return;

    const activeMode = customMode || mode;
    setIsAnalyzing(true);
    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const imageData = canvasRef.current.toDataURL('image/jpeg', 0.8);
      
      try {
        let analysis;
        
        const result = await handleAPIRequest(async () => {
          if (activeMode === 'ocr') {
            const ocrResponse = await sentraAPI.readText(imageData, 'en');
            
            if (ocrResponse.success && ocrResponse.data) {
              return {
                description: ocrResponse.data.extractedText || 'No text detected',
                hazards: [],
                objects: ['text'],
                narration: ocrResponse.data.audioNarration || ocrResponse.data.extractedText
              };
            }
          } else {
            const sceneResponse = await sentraAPI.analyzeScene(imageData, activeMode);
            
            if (sceneResponse.success && sceneResponse.data) {
              const hazards = sceneResponse.data.safetyAlerts || [];
              const description = sceneResponse.data.sceneDescription || 'Scene analyzed';
              
              let narrative = "";
              if (hazards.length > 0) {
                narrative = `Warning! ${hazards.join(". ")}. `;
              }
              narrative += description;
              
              return {
                description,
                hazards,
                objects: (sceneResponse.data.objects || []).map((obj: any) => obj.name || obj),
                narration: sceneResponse.data.narration || narrative
              };
            }
          }
          throw new Error('Analysis failed');
        });
        
        if (result.success && result.data) {
          analysis = result.data;
          speak(result.data.narration);
        } else {
          speak(result.error || "Analysis failed. Please try again.");
        }
        
        if (analysis) {
          setLastAnalysis(analysis);
        }
      } finally {
        setIsAnalyzing(false);
      }
    }
  }, [isAnalyzing, mode, speak]);

  // Passive mode auto-analysis
  useEffect(() => {
    let interval: any;
    if (isActive && mode === 'passive') {
      interval = setInterval(() => {
        runAnalysis('passive');
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [isActive, mode, runAnalysis]);

  const changeMode = (newMode: 'passive' | 'active' | 'ocr') => {
    setMode(newMode);
    speak(`${newMode} mode activated.`);
    if (isActive) runAnalysis(newMode);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white overflow-hidden relative font-sans">
      {/* Video Viewport */}
      <div className="flex-1 relative bg-slate-900 border-b-8 border-yellow-400">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* HUD Elements */}
        <div className="absolute inset-0 pointer-events-none p-6 flex flex-col">
          <div className="flex justify-between">
            <button 
              onClick={onBack} 
              className="pointer-events-auto w-24 h-24 bg-yellow-400 text-black rounded-3xl flex items-center justify-center active:scale-95 transition-all shadow-2xl border-4 border-black"
              aria-label="Exit Vision"
            >
              <ArrowLeft size={48} strokeWidth={4} />
            </button>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`pointer-events-auto w-24 h-24 rounded-3xl flex items-center justify-center active:scale-95 transition-all shadow-2xl border-4 border-black ${isMuted ? 'bg-red-600 text-white' : 'bg-yellow-400 text-black'}`}
              aria-label={isMuted ? "Unmute narration" : "Mute narration"}
            >
              {isMuted ? <VolumeX size={48} strokeWidth={4} /> : <Volume2 size={48} strokeWidth={4} />}
            </button>
          </div>

          <div className="mt-auto space-y-4">
            {lastAnalysis?.hazards.length > 0 && (
              <div className="bg-red-700 p-8 rounded-[2rem] border-8 border-white flex items-center gap-6 animate-pulse shadow-[0_0_50px_rgba(185,28,28,0.5)]">
                <AlertTriangle size={64} strokeWidth={4} />
                <div className="flex-1">
                  <h3 className="text-3xl font-black uppercase tracking-tighter">IMMEDIATE HAZARD</h3>
                  <p className="text-2xl font-bold">{lastAnalysis.hazards[0]}</p>
                </div>
              </div>
            )}
            
            {lastAnalysis && (
              <div className="bg-black border-4 border-yellow-400 p-8 rounded-[2rem] shadow-2xl">
                <div className="flex items-start gap-4">
                  <Info size={32} className="text-yellow-400 shrink-0" strokeWidth={3} />
                  <p className="text-3xl font-black leading-tight uppercase tracking-tight">
                    {lastAnalysis.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control Panel - High Contrast, Large Targets */}
      <div className="bg-black p-4 flex flex-col gap-4">
        {isActive && (
          <div className="grid grid-cols-3 gap-4 h-48">
            <ModeButton 
              active={mode === 'passive'} 
              icon={<Eye size={40} strokeWidth={3} />} 
              label="PASSIVE" 
              onClick={() => changeMode('passive')}
              color="bg-yellow-400"
            />
            <ModeButton 
              active={mode === 'active'} 
              icon={<Search size={40} strokeWidth={3} />} 
              label="ACTIVE" 
              onClick={() => changeMode('active')}
              color="bg-white"
            />
            <ModeButton 
              active={mode === 'ocr'} 
              icon={<Type size={40} strokeWidth={3} />} 
              label="READ TEXT" 
              onClick={() => changeMode('ocr')}
              color="bg-blue-500"
            />
          </div>
        )}

        <div className="h-40 flex gap-4">
          {!isActive ? (
            <button 
              onClick={startCamera}
              className="flex-1 bg-yellow-400 text-black rounded-[2.5rem] flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform border-4 border-black"
            >
              <Play size={64} fill="currentColor" />
              <span className="text-3xl font-black uppercase tracking-widest">START ASSISTANT</span>
            </button>
          ) : (
            <>
              <button 
                onClick={() => runAnalysis()}
                disabled={isAnalyzing}
                className="flex-1 bg-emerald-500 text-white rounded-[2.5rem] flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50 border-4 border-white"
              >
                {isAnalyzing ? <Loader2 size={64} className="animate-spin" strokeWidth={4} /> : <Camera size={64} strokeWidth={4} />}
                <span className="text-2xl font-black uppercase">SCAN NOW</span>
              </button>
              <button 
                onClick={stopCamera}
                className="w-40 bg-red-600 text-white rounded-[2.5rem] flex items-center justify-center active:scale-95 transition-transform border-4 border-white"
              >
                <Square size={54} fill="currentColor" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Visual Indicator for speaking */}
      {isSpeaking && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50">
          <div className="flex gap-3">
            {[1,2,3,4,5].map(i => (
              <div 
                key={i} 
                className="w-6 bg-yellow-400 rounded-full animate-pulse shadow-[0_0_30px_rgba(250,204,21,0.5)]" 
                style={{ height: '6rem', animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ModeButton: React.FC<{ active: boolean, icon: React.ReactNode, label: string, onClick: () => void, color: string }> = ({ active, icon, label, onClick, color }) => (
  <button 
    onClick={onClick}
    className={`flex-1 rounded-[2rem] flex flex-col items-center justify-center gap-2 transition-all border-4 ${active ? `ring-8 ring-white ${color} text-black` : 'bg-slate-900 text-slate-400 border-slate-800 opacity-60'}`}
  >
    {icon}
    <span className="text-xs font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default VisionView;
