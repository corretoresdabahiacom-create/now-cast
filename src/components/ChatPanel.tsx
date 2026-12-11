import React, { useState } from 'react';
import { ChatMessage, LanguageCode } from '../types';
import { translations } from '../i18n';
import { Bot, Send, Sparkles, BrainCircuit, Image as ImageIcon, Video, X, Loader2 } from 'lucide-react';

interface ChatPanelProps {
  onClose: () => void;
  lang: LanguageCode;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ onClose, lang }) => {
  const t = translations[lang] || translations.pt;
  const [input, setInput] = useState('');
  const [thinkingMode, setThinkingMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: 'Olá! Sou o NowEngine Climate Intelligence Assistant. Pergunte-me sobre previsões de colheita, consenso triplo (OWM/NOAA/INMET), ou gere imagens de satélite e vídeos Veo simulados.',
      timestamp: new Date().toLocaleTimeString().slice(0, 5)
    }
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: input.trim(),
      timestamp: new Date().toLocaleTimeString().slice(0, 5)
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const endpoint = thinkingMode ? '/api/ai/thinking' : '/api/ai/chat';
      const payload = thinkingMode ? { complexQuery: userMsg.text } : { messages: [...messages, userMsg], modelName: 'gemini-3.5-flash' };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      const replyText = data.reply || data.thinkingOutput || 'Análise de consenso concluída com sucesso.';

      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: thinkingMode ? 'consensus' : 'ai',
          text: replyText,
          timestamp: new Date().toLocaleTimeString().slice(0, 5),
          roleTag: thinkingMode ? 'Thinking Mode 3.1 Pro' : 'NowEngine ML'
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: 'Consenso NowEngine simulado offline: Condições pluviométricas normais para a execução de tarefas agendadas no setor georreferenciado.',
          timestamp: new Date().toLocaleTimeString().slice(0, 5)
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerImage = async () => {
    setLoading(true);
    setMessages(prev => [...prev, { id: `user-img-${Date.now()}`, sender: 'user', text: 'Gerar imagem de satélite georreferenciada (2K)...', timestamp: new Date().toLocaleTimeString().slice(0,5) }]);
    try {
      const res = await fetch('/api/ai/image-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Agricultural satellite radar precipitation heat map over Sao Paulo farm fields', qualitySize: '2K' })
      });
      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          id: `ai-img-${Date.now()}`,
          sender: 'ai',
          text: `Satélite Sentinel-2 Sync (${data.note || '2K'}):\n![Mapa de Satélite](${data.imageUrl})`,
          timestamp: new Date().toLocaleTimeString().slice(0,5)
        }
      ]);
    } catch {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerVideo = async () => {
    setLoading(true);
    setMessages(prev => [...prev, { id: `user-vid-${Date.now()}`, sender: 'user', text: 'Simular evolução de frentes frias em vídeo (Veo)...', timestamp: new Date().toLocaleTimeString().slice(0,5) }]);
    try {
      const res = await fetch('/api/ai/video-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Storm cloud fronts moving across agricultural plains' })
      });
      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          id: `ai-vid-${Date.now()}`,
          sender: 'ai',
          text: `Análise Veo Vídeo Simulação (${data.engine}):\n[Vídeo Demonstrativo Carregado com Sucesso]`,
          timestamp: new Date().toLocaleTimeString().slice(0,5)
        }
      ]);
    } catch {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-300">
      <div className="p-4 bg-[#4f4f4f] text-white flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-[#87ceeb] text-slate-900 rounded-lg font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide">{t.chatBtn}</h3>
            <p className="text-[10px] text-slate-300">Consenso Triplo (NOAA/INMET/OWM)</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode selectors */}
      <div className="p-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={thinkingMode}
            onChange={(e) => setThinkingMode(e.target.checked)}
            className="rounded text-[#87ceeb] focus:ring-0"
          />
          <BrainCircuit className={`w-4 h-4 ${thinkingMode ? 'text-[#87ceeb] animate-pulse' : 'text-slate-400'}`} />
          <span className="font-semibold">{t.thinkingToggle}</span>
        </label>

        <div className="flex gap-1.5">
          <button onClick={handleTriggerImage} disabled={loading} className="px-2 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-bold text-[#87ceeb] hover:bg-slate-50 flex items-center gap-1 cursor-pointer disabled:opacity-50" title="Gerar Imagem de Satélite">
            <ImageIcon className="w-3 h-3" />
            <span>Satélite</span>
          </button>
          <button onClick={handleTriggerVideo} disabled={loading} className="px-2 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-bold text-amber-500 hover:bg-slate-50 flex items-center gap-1 cursor-pointer disabled:opacity-50" title="Gerar Vídeo Veo">
            <Video className="w-3 h-3" />
            <span>Veo</span>
          </button>
        </div>
      </div>

      {/* Message history */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 dark:bg-slate-950">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-1 mb-1 px-1">
                <span className="text-[10px] font-bold text-slate-500">{isUser ? 'Você' : (msg.roleTag || 'NowEngine IA')}</span>
                <span className="text-[9px] text-slate-400 font-mono">({msg.timestamp})</span>
              </div>
              <div className={`p-3 rounded-2xl max-w-[88%] text-xs leading-relaxed ${
                isUser ? 'bg-[#87ceeb] text-slate-900 rounded-tr-none font-medium shadow-xs' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-xs whitespace-pre-wrap'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 p-2 italic animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-[#87ceeb]" />
            <span>Analisando isóbaras e consenso climático...</span>
          </div>
        )}
      </div>

      {/* Input area */}
      <form onSubmit={handleSend} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte sobre clima ou logística..."
          className="flex-1 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 border-none focus:outline-none focus:ring-1 focus:ring-[#87ceeb]"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2.5 bg-[#87ceeb] text-slate-900 rounded-xl font-bold shadow hover:bg-[#72bde0] transition-colors cursor-pointer disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
