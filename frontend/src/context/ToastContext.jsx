import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, Zap, Award, Info, AlertCircle, X } from 'lucide-react';
import { soundFx } from '../utils/audioFx';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, title, message) => {
    const id = Date.now() + Math.random();
    
    // Play associated sound effect
    if (type === 'points' || type === 'success') {
      soundFx.playSuccess();
    } else if (type === 'badge') {
      soundFx.playLevelUp();
    } else {
      soundFx.playTap();
    }

    setToasts((prev) => [...prev, { id, type, title, message }]);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toast = {
    success: (title, message) => addToast('success', title, message),
    points: (pts, message) => addToast('points', `+${pts} Points Awarded!`, message),
    badge: (name, message) => addToast('badge', `Badge Unlocked: ${name}!`, message),
    info: (title, message) => addToast('info', title, message),
    error: (title, message) => addToast('error', title, message),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast floating container */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => {
          let icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
          let border = 'border-emerald-500/40 bg-emerald-950/80 shadow-glow-emerald';

          if (t.type === 'points') {
            icon = <Zap className="w-5 h-5 text-amber-400 fill-amber-400/40 shrink-0" />;
            border = 'border-amber-500/40 bg-slate-900/90 shadow-glow-amber';
          } else if (t.type === 'badge') {
            icon = <Award className="w-5 h-5 text-purple-400 shrink-0" />;
            border = 'border-purple-500/50 bg-slate-900/90 shadow-lg shadow-purple-500/20';
          } else if (t.type === 'info') {
            icon = <Info className="w-5 h-5 text-cyan-400 shrink-0" />;
            border = 'border-cyan-500/40 bg-slate-900/90 shadow-glow-cyan';
          } else if (t.type === 'error') {
            icon = <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
            border = 'border-rose-500/40 bg-slate-900/90 shadow-lg shadow-rose-500/20';
          }


          return (
            <div
              key={t.id}
              className={`pointer-events-auto p-4 rounded-xl border backdrop-blur-md flex items-start gap-3 transition-all duration-300 transform translate-y-0 text-white ${border}`}
            >
              {icon}
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold font-heading">{t.title}</h4>
                {t.message && (
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    {t.message}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-white transition p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
