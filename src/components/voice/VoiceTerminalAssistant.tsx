import React, { useState, useEffect, useRef } from 'react';
import { StockQuote } from '../../types/stock';
import { ActiveTab } from '../common/Header';
import { VoiceCommandService, VoiceCommandResult } from '../../services/voiceCommandService';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  X, 
  Sparkles, 
  ArrowRight, 
  AlertCircle,
  HelpCircle,
  Command
} from 'lucide-react';

interface VoiceTerminalAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  availableStocks: StockQuote[];
  activeStock?: StockQuote;
  onSelectStock: (stock: StockQuote) => void;
  onSwitchTab: (tab: ActiveTab) => void;
  onFilterWatchlist: (filter: 'ALL' | 'NIFTY50' | 'FNO' | 'GAINERS' | 'LOSERS') => void;
  onOpenSearchWithQuery?: (query: string) => void;
}

export const VoiceTerminalAssistant: React.FC<VoiceTerminalAssistantProps> = ({
  isOpen,
  onClose,
  availableStocks,
  activeStock,
  onSelectStock,
  onSwitchTab,
  onFilterWatchlist,
  onOpenSearchWithQuery,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [responseMessage, setResponseMessage] = useState<string>('Listening for terminal voice command...');
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);

  const isSupported = VoiceCommandService.isSpeechRecognitionSupported();

  // Initialize SpeechRecognition instance
  useEffect(() => {
    if (!isSupported) {
      setErrorStatus('Web Speech API is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
      setErrorStatus(null);
      setResponseMessage('Listening... Speak a stock or command.');
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          currentInterim += event.results[i][0].transcript;
        }
      }

      setInterimText(currentInterim);

      if (finalTranscript) {
        setTranscript(finalTranscript);
        handleExecuteCommand(finalTranscript);

        // Reset silence timer
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          stopListening();
        }, 3500);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('[VoiceAssistant] Speech error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setErrorStatus('Microphone permission denied. Please allow microphone access in your browser settings.');
      } else if (event.error === 'network') {
        setErrorStatus('Network error occurred during speech recognition.');
      } else if (event.error !== 'no-speech') {
        setErrorStatus(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText('');
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    };
  }, [isSupported]);

  // Start listening when opened
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setInterimText('');
      setErrorStatus(null);
      setResponseMessage('Ready. Say "Show Reliance", "Price of TCS", or "Top gainers".');
      startListening();
    } else {
      stopListening();
    }
  }, [isOpen]);

  const startListening = () => {
    if (!recognitionRef.current || isListening) return;
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      console.warn('Recognition start caught:', e);
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (e) {
      console.warn('Recognition stop caught:', e);
    }
  };

  const handleExecuteCommand = (rawText: string) => {
    const result: VoiceCommandResult = VoiceCommandService.parseCommand(
      rawText,
      availableStocks,
      activeStock
    );

    setResponseMessage(result.feedbackText);
    VoiceCommandService.speak(result.feedbackText, isMuted);

    switch (result.action) {
      case 'NAVIGATE_STOCK':
        if (result.targetSymbol) {
          const s = availableStocks.find(item => item.symbol === result.targetSymbol);
          if (s) {
            onSelectStock(s);
            onSwitchTab('chart');
          }
        }
        break;

      case 'CHECK_PRICE':
        if (result.targetSymbol) {
          const s = availableStocks.find(item => item.symbol === result.targetSymbol);
          if (s) {
            onSelectStock(s);
          }
        }
        break;

      case 'SWITCH_TAB':
        if (result.tab) {
          onSwitchTab(result.tab);
        }
        break;

      case 'FILTER_WATCHLIST':
        if (result.filter) {
          onFilterWatchlist(result.filter);
        }
        break;

      case 'SEARCH':
        if (result.searchQuery && onOpenSearchWithQuery) {
          onOpenSearchWithQuery(result.searchQuery);
          onClose();
        }
        break;

      case 'TOGGLE_MUTE':
        setIsMuted(prev => !prev);
        break;

      default:
        break;
    }
  };

  const handleQuickCommand = (cmd: string) => {
    setTranscript(cmd);
    handleExecuteCommand(cmd);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-[#0E131F] border border-[#1E293B] rounded-2xl shadow-2xl p-6 relative overflow-hidden flex flex-col gap-5 text-slate-100"
        onClick={e => e.stopPropagation()}
      >
        {/* Glow ambient decoration */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 text-white shadow-md">
              <Command className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-slate-100">
                  Voice Command Terminal
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-sky-950/80 border border-sky-800 text-sky-400">
                  Web Speech API
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                Speak stock queries, tab navigations, and watchlist filters
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mute Button */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-2 rounded-lg border transition ${
                isMuted
                  ? 'bg-amber-950/40 border-amber-800/40 text-amber-400'
                  : 'bg-[#161F30] border-[#2B384E] text-slate-300 hover:text-white'
              }`}
              title={isMuted ? 'Unmute voice responses' : 'Mute voice responses'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-400 hover:text-slate-100 transition"
              title="Close Voice Assistant (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Microphone Pulse & Status Display */}
        <div className="flex flex-col items-center justify-center py-4 relative">
          {/* Animated Waveform Rings */}
          <div className="relative flex items-center justify-center">
            {isListening && (
              <>
                <div className="absolute w-24 h-24 rounded-full bg-sky-500/20 animate-ping pointer-events-none" />
                <div className="absolute w-20 h-20 rounded-full bg-indigo-500/20 animate-pulse pointer-events-none" />
              </>
            )}

            <button
              onClick={isListening ? stopListening : startListening}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 z-10 cursor-pointer ${
                isListening
                  ? 'bg-gradient-to-tr from-sky-500 to-indigo-600 text-white scale-105 shadow-sky-500/30'
                  : 'bg-[#161F30] border border-[#2B384E] text-slate-400 hover:text-slate-200'
              }`}
              title={isListening ? 'Click to stop listening' : 'Click to start listening'}
            >
              {isListening ? (
                <Mic className="w-7 h-7 animate-pulse" />
              ) : (
                <MicOff className="w-7 h-7" />
              )}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <span className={isListening ? 'text-sky-300 font-semibold' : 'text-slate-400'}>
              {isListening ? 'Listening for speech...' : 'Microphone Paused (Click to speak)'}
            </span>
          </div>
        </div>

        {/* Live Audio Transcript Box */}
        <div className="bg-[#0B0E14] border border-[#1E293B] rounded-xl p-3.5 space-y-2 font-mono text-xs">
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Live Transcript:</span>
            {isListening && <span className="text-emerald-400 animate-pulse">● Active</span>}
          </div>

          <div className="min-h-[44px] flex items-center text-slate-200">
            {transcript ? (
              <span className="text-sky-300 font-semibold">"{transcript}"</span>
            ) : interimText ? (
              <span className="text-slate-400 italic">"{interimText}..."</span>
            ) : (
              <span className="text-slate-600 italic">Speak now or click a prompt below...</span>
            )}
          </div>

          {/* Assistant Action Response */}
          <div className="pt-2 border-t border-[#1E293B]/60 flex items-start gap-2 text-emerald-400">
            <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-300" />
            <span className="text-slate-300 leading-relaxed font-sans text-xs">
              {responseMessage}
            </span>
          </div>
        </div>

        {/* Error State Banner */}
        {errorStatus && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/50 text-red-200 text-xs flex items-start gap-2 font-sans">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorStatus}</span>
          </div>
        )}

        {/* Quick Suggestion Chips */}
        <div>
          <div className="text-[11px] font-mono text-slate-400 mb-2 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>Sample voice commands to try:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              'Show RELIANCE',
              'What is the price of TCS?',
              'Show top gainers',
              'Show top losers',
              'Option chain',
              'Financials',
              'Screener',
              'Portfolio'
            ].map(cmd => (
              <button
                key={cmd}
                onClick={() => handleQuickCommand(cmd)}
                className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-sky-300 transition cursor-pointer flex items-center gap-1.5"
              >
                <span>"{cmd}"</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
