import React, { useState, useEffect, useRef } from 'react';
import { mentorApi } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { Bot, Send, X, Sparkles, MessageSquare, Minimize2 } from 'lucide-react';

export const FloatingMentorDrawer = () => {
  const { user, digitalTwin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Only render for authenticated students
  if (!user || user.role !== 'student') return null;

  const weakTopics = digitalTwin?.weak_topics || [];

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const fetchHistory = async () => {
        try {
          const res = await mentorApi.getHistory();
          setMessages(res.data);
        } catch (e) {}
      };
      fetchHistory();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, isOpen]);

  const handleSend = async (customPrompt) => {
    const text = customPrompt || inputMsg;
    if (!text.trim() || sending) return;

    const userMsg = text.trim();
    setInputMsg('');
    setSending(true);

    const tempBubble = {
      id: Date.now(),
      message: userMsg,
      response: null,
    };
    setMessages((prev) => [...prev, tempBubble]);

    try {
      const res = await mentorApi.sendMessage(userMsg);
      setMessages((prev) =>
        prev.map((m) => (m.id === tempBubble.id ? res.data : m))
      );
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempBubble.id
            ? { ...m, response: 'Keep focusing on your weak topics for maximum impact!' }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Action Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-semibold text-xs shadow-xl shadow-emerald-900/40 hover:scale-105 transition-all duration-300 border border-emerald-400/40 group cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
          </div>
          <span className="font-heading tracking-wide">Ask Eco Mentor</span>
        </button>
      )}

      {/* Floating Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[480px] rounded-2xl glass-panel border-emerald-500/40 shadow-2xl flex flex-col overflow-hidden bg-slate-950/95 backdrop-blur-xl">
          {/* Header */}
          <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-emerald-950/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-heading text-white flex items-center gap-1.5">
                  EcoTwin AI Copilot
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Active
                  </span>
                </h4>
                <p className="text-[10px] text-slate-400">Contextual In-App Guidance</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-xs">
            {messages.length === 0 && (
              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-slate-300 space-y-2 text-[11px]">
                <p className="font-medium text-emerald-400">🌱 Greetings, {user.name}!</p>
                <p>
                  I'm your on-demand sustainability copilot. Ask me questions about concepts you're studying or advice on completing challenges.
                </p>
                {weakTopics.length > 0 && (
                  <p className="text-amber-300">
                    Focus hint: You currently have growth opportunities in <strong>{weakTopics[0]}</strong>.
                  </p>
                )}
              </div>
            )}

            {messages.map((m) => (
              <React.Fragment key={m.id}>
                <div className="flex justify-end">
                  <div className="p-2.5 rounded-xl rounded-tr-none bg-emerald-600/30 border border-emerald-500/30 text-emerald-100 max-w-[80%]">
                    {m.message}
                  </div>
                </div>

                {m.response ? (
                  <div className="flex justify-start">
                    <div className="p-2.5 rounded-xl rounded-tl-none bg-slate-900 border border-white/10 text-slate-200 max-w-[85%] whitespace-pre-line leading-relaxed text-[11px]">
                      {m.response}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5 py-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                    Thinking...
                  </div>
                )}
              </React.Fragment>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 border-t border-white/10 flex items-center gap-2 bg-slate-900/40"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Ask a question..."
              className="input-field text-xs py-2 px-3 flex-1"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !inputMsg.trim()}
              className="btn-primary py-2 px-3 text-xs"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
