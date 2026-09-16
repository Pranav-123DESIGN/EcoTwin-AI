import React, { useState, useEffect, useRef } from 'react';
import { mentorApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { soundFx } from '../utils/audioFx';
import { Bot, Send, User, Sparkles, AlertCircle, Compass, Lightbulb } from 'lucide-react';

export const MentorChatPage = () => {
  const { digitalTwin } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const weakTopics = digitalTwin?.weak_topics || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await mentorApi.getHistory();
        setMessages(res.data);
      } catch (err) {
        console.error('Error fetching mentor chat history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || sending) return;

    soundFx.playClick();
    const userMessage = text.trim();
    setInputMsg('');
    setSending(true);

    // Optimistic user bubble
    const tempUserBubble = {
      id: Date.now(),
      message: userMessage,
      response: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserBubble]);

    try {
      const res = await mentorApi.sendMessage(userMessage);
      soundFx.playChime();
      setMessages((prev) =>
        prev.map((m) => (m.id === tempUserBubble.id ? res.data : m))
      );
    } catch (err) {
      console.error('Mentor chat error:', err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempUserBubble.id
            ? {
                ...m,
                response:
                  "I'm currently recalibrating my telemetry data. Remember: prioritizing your weak topics is always a great strategy!",
              }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const handlePromptClick = (prompt) => {
    handleSend(prompt);
  };

  const suggestedPrompts = [
    weakTopics.length > 0
      ? `How can I improve my mastery in ${weakTopics[0]}?`
      : 'What daily environmental action has the highest carbon impact?',
    'Explain how phantom energy loads impact my electric bill.',
    'Give me a creative campus waste reduction scenario.',
  ];

  return (
    <div className="space-y-4 pb-8 max-w-4xl mx-auto h-[calc(100vh-6.5rem)] flex flex-col">
      {/* Header */}
      <div className="glass-panel p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-md shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold font-heading text-white flex items-center gap-2">
              EcoTwin AI Mentor
              <span className="badge-tag bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] py-0.5">
                Gemini 1.5 Flash
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Personalized guidance informed by your live weak topics & active twin metrics
            </p>
          </div>
        </div>

        {weakTopics.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Targeting: {weakTopics[0]}</span>
          </div>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-panel p-4 sm:p-6 overflow-y-auto space-y-4">
        {/* Welcome Message from Mentor */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
            <Bot className="w-4 h-4" />
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 text-xs sm:text-sm text-slate-200 space-y-2 max-w-xl">
            <p>
              Greetings! I am your <strong>EcoTwin AI Mentor</strong>. I monitor your learning loops, quiz attempts, and real-world actions in real time.
            </p>
            {weakTopics.length > 0 ? (
              <p className="text-amber-300/90 text-xs">
                💡 Notice: Your digital twin currently reflects opportunities in{' '}
                <strong>{weakTopics.join(' & ')}</strong>. Ask me anything to clarify these topics or explore practical solutions!
              </p>
            ) : (
              <p className="text-emerald-300/90 text-xs">
                🌿 Fantastic job maintaining balanced mastery across all environmental disciplines!
              </p>
            )}
          </div>
        </div>

        {/* History Bubbles */}
        {messages.map((item) => (
          <React.Fragment key={item.id}>
            {/* User Bubble */}
            <div className="flex items-start justify-end gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 text-xs sm:text-sm text-emerald-100 max-w-xl">
                {item.message}
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            </div>

            {/* AI Response Bubble */}
            {item.response ? (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line max-w-xl">
                  {item.response}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-white/5 text-xs text-slate-400 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                  Formulating contextual environmental advice...
                </div>
              </div>
            )}
          </React.Fragment>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {suggestedPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handlePromptClick(prompt)}
            disabled={sending}
            className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-900/60 border border-white/10 hover:border-emerald-500/30 text-slate-300 hover:text-white transition truncate max-w-xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Ask your mentor about waste reduction, water conservation, eco careers..."
          className="input-field flex-1"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !inputMsg.trim()}
          className="btn-primary py-3 px-5 text-xs"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
