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
          let icon = <div className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200"><CheckCircle2 className="w-4 h-4" /></div>;
          let accent = 'border-emerald-200';

          if (t.type === 'points') {
            icon = <div className="p-1.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200"><Zap className="w-4 h-4 fill-amber-500 text-amber-500" /></div>;
            accent = 'border-amber-200';
          } else if (t.type === 'badge') {
            icon = <div className="p-1.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-200"><Award className="w-4 h-4" /></div>;
            accent = 'border-purple-200';
          } else if (t.type === 'info') {
            icon = <div className="p-1.5 rounded-xl bg-sky-50 text-sky-600 border border-sky-200"><Info className="w-4 h-4" /></div>;
            accent = 'border-sky-200';
          } else if (t.type === 'error') {
            icon = <div className="p-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200"><AlertCircle className="w-4 h-4" /></div>;
            accent = 'border-rose-200';
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-auto p-4 rounded-2xl bg-white border ${accent} shadow-[0_10px_30px_rgba(20,80,50,0.12)] flex items-start gap-3 transition-all duration-300 text-[#16352A] animate-fade-in`}
            >
              {icon}
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold font-heading text-[#16352A]">{t.title}</h4>
                {t.message && (
                  <p className="text-[11px] text-[#527064] mt-0.5 leading-relaxed font-medium">
                    {t.message}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-[#527064] hover:text-[#16352A] transition p-1 rounded-lg hover:bg-[#F5F9F6]"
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
