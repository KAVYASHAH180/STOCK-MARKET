import React, { useState } from 'react';
import { StockQuote } from '../../types/stock';
import { AIInsightsEngine } from '../../services/aiInsightsEngine';
import { Bot, Send, User, Sparkles, MessageSquare } from 'lucide-react';

interface AiAssistantProps {
  activeStock: StockQuote;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ activeStock }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Namaste! I am your AI Indian Equity Analyst. I have analyzed real-time order books, technical trends, financial statements, and concall notes for **${activeStock.symbol}** (${activeStock.name}). What would you like to explore?`,
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      timestamp: 'Just now'
    };

    const aiResponseText = AIInsightsEngine.askAiAssistant(input, activeStock);
    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: aiResponseText,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  const quickPrompts = [
    `Why is ${activeStock.symbol} moving today?`,
    `What is the technical target & stop loss for ${activeStock.symbol}?`,
    `Explain Indian STCG & LTCG capital gains tax rules`,
    `Analyze debt and promoter pledge risks for ${activeStock.symbol}`,
  ];

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col h-[520px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Conversational Research Analyst</h3>
            <p className="text-xs text-slate-400">Trained on Indian NSE/BSE corporate filings, concall transcripts, and technicals</p>
          </div>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono">
          Context: {activeStock.symbol}
        </span>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 p-2">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`p-3 rounded-xl max-w-[85%] text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-sky-600 text-white rounded-tr-xs shadow-md'
                  : 'bg-[#0E131F] border border-[#1E293B] text-slate-200 rounded-tl-xs shadow-inner'
              }`}
            >
              <div className="whitespace-pre-line font-sans">{msg.text}</div>
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center text-slate-200 shrink-0">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Prompts */}
      <div className="pt-2 flex items-center gap-1.5 overflow-x-auto pb-2 text-[11px]">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInput(prompt);
            }}
            className="px-2.5 py-1 rounded-full bg-[#0E131F] border border-[#1E293B] hover:border-sky-500/50 text-slate-300 whitespace-nowrap transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="pt-2 border-t border-[#1E293B] flex items-center gap-2">
        <input
          type="text"
          placeholder={`Ask anything about ${activeStock.symbol}, Indian taxation, earnings, or market trends...`}
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 bg-[#0E131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
