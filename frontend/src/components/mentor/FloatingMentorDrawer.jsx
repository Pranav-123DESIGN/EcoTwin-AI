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

  const isStudent = user?.role === 'student';
  const weakTopics = digitalTwin?.weak_topics || [];

  useEffect(() => {
    if (isStudent && isOpen && messages.length === 0) {
      const fetchHistory = async () => {
        try {
          const res = await mentorApi.getHistory();
          setMessages(res.data);
        } catch (e) {}
      };
      fetchHistory();
    }
  }, [isStudent, isOpen, messages.length]);

  useEffect(() => {
    if (isStudent && isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isStudent, messages, sending, isOpen]);

  // Only render for authenticated students
  if (!isStudent) return null;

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
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white font-semibold text-xs shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 transition-all duration-300 border border-purple-300/40 group cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
          </div>
          <span className="font-heading tracking-wide">Ask Eco Mentor</span>
        </button>
      )}

      {/* Floating Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[490px] rounded-3xl bg-white border border-[#DCE9E1] shadow-2xl flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="p-3.5 border-b border-[#DCE9E1] flex items-center justify-between bg-gradient-to-r from-[#F5F3FF] to-[#EDE9FE]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center text-white shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-heading text-[#16352A] flex items-center gap-1.5">
                  EcoTwin AI Copilot
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] font-semibold border border-purple-200">
                    Active
                  </span>
                </h4>
                <p className="text-[10px] text-[#527064]">Contextual In-App Guidance</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl text-[#527064] hover:text-[#16352A] hover:bg-purple-200/50 transition"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-xs bg-[#F5F9F6]/50">
            {messages.length === 0 && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#DCE9E1] text-[#16352A] space-y-2 text-[11px] shadow-xs">
                <p className="font-semibold text-[#7C3AED]">🌱 Greetings, {user.name}!</p>
                <p className="text-[#527064] leading-relaxed">
                  I'm your on-demand sustainability copilot. Ask me questions about concepts you're studying or advice on completing challenges.
                </p>
                {weakTopics.length > 0 && (
                  <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[10px]">
                    Focus hint: You currently have growth opportunities in <strong>{weakTopics[0]}</strong>.
                  </div>
                )}
              </div>
            )}

            {messages.map((m) => (
              <React.Fragment key={m.id}>
                <div className="flex justify-end">
                  <div className="p-3 rounded-2xl rounded-tr-none bg-[#7C3AED] text-white max-w-[82%] shadow-xs font-medium">
                    {m.message}
                  </div>
                </div>

                {m.response ? (
                  <div className="flex justify-start">
                    <div className="p-3 rounded-2xl rounded-tl-none bg-white border border-[#DCE9E1] text-[#16352A] max-w-[85%] whitespace-pre-line leading-relaxed text-[11px] shadow-xs">
                      {m.response}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-[#527064] flex items-center gap-1.5 py-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6] animate-spin" />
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
            className="p-2.5 border-t border-[#DCE9E1] flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Ask a question..."
              className="input-field text-xs py-2 px-3 flex-1 bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !inputMsg.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-xs disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
