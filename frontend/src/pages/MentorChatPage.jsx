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
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-5 border border-[#DCE9E1] shadow-xs flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#8B5CF6] to-[#7C3AED] p-0.5 shadow-xs flex items-center justify-center text-white">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold font-heading text-[#16352A] flex items-center gap-2">
              EcoTwin AI Mentor
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE] text-[10px] font-semibold">
                Gemini 1.5 Flash
              </span>
            </h2>
            <p className="text-xs text-[#527064]">
              Personalized guidance informed by your live weak topics & active twin metrics
            </p>
          </div>
        </div>

        {weakTopics.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[#D97706] text-xs font-semibold">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Targeting: {weakTopics[0]}</span>
          </div>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-3xl p-5 sm:p-6 overflow-y-auto space-y-4 border border-[#DCE9E1] shadow-xs">
        {/* Welcome Message from Mentor */}
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED] shrink-0 mt-0.5 shadow-2xs">
            <Bot className="w-5 h-5" />
          </div>
          <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1] text-xs sm:text-sm text-[#16352A] space-y-2 max-w-xl">
            <p className="leading-relaxed">
              Greetings! I am your <strong>EcoTwin AI Mentor</strong>. I monitor your learning loops, quiz attempts, and real-world actions in real time.
            </p>
            {weakTopics.length > 0 ? (
              <p className="text-[#D97706] text-xs font-medium">
                💡 Notice: Your digital twin currently reflects opportunities in{' '}
                <strong>{weakTopics.join(' & ')}</strong>. Ask me anything to clarify these topics or explore practical solutions!
              </p>
            ) : (
              <p className="text-[#16A34A] text-xs font-medium">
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
              <div className="p-3.5 rounded-2xl rounded-tr-none bg-[#7C3AED] text-white text-xs sm:text-sm max-w-xl font-medium shadow-xs leading-relaxed">
                {item.message}
              </div>
              <div className="w-8 h-8 rounded-xl bg-[#16352A] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-2xs">
                <User className="w-4 h-4" />
              </div>
            </div>

            {/* AI Response Bubble */}
            {item.response ? (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED] shrink-0 mt-0.5 shadow-2xs">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-none bg-[#F5F9F6] border border-[#DCE9E1] text-xs sm:text-sm text-[#16352A] leading-relaxed whitespace-pre-line max-w-xl shadow-2xs">
                  {item.response}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED] shrink-0 mt-0.5 shadow-2xs">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1] text-xs text-[#527064] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6] animate-spin" />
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
            className="text-xs px-3.5 py-2 rounded-2xl bg-white border border-[#DCE9E1] hover:border-[#8B5CF6] text-[#527064] hover:text-[#16352A] transition truncate max-w-xs shadow-2xs font-medium"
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
        className="flex items-center gap-2.5 shrink-0"
      >
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Ask your mentor about waste reduction, water conservation, eco careers..."
          className="input-field flex-1 bg-white border-[#DCE9E1] focus:bg-white"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !inputMsg.trim()}
          className="px-5 py-3 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-xs disabled:opacity-50 transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
