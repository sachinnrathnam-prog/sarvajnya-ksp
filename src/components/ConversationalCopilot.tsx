import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Code, 
  FileText, ChevronDown, ChevronUp, Layers,
  Terminal, ShieldCheck, ArrowRight, Zap, RefreshCw, ExternalLink
} from 'lucide-react';
import type { ChatMessage, Language, UserProfile } from '../types';
import { SAMPLE_SUGGESTED_PROMPTS, processUserQuery } from '../data/aiQueryEngine';

interface ConversationalCopilotProps {
  language: Language;
  currentUser: UserProfile;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onNavigateToTab: (tab: string, targetId?: string) => void;
  onExportPdf: (message: ChatMessage) => void;
}

export const ConversationalCopilot: React.FC<ConversationalCopilotProps> = ({
  language,
  currentUser,
  messages,
  setMessages,
  onNavigateToTab,
  onExportPdf,
}) => {
  const isKn = language === 'kn';
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const [expandedXaiId, setExpandedXaiId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = isKn ? 'kn-IN' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [isKn]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert(isKn ? 'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗ್ರಹಿಕೆ ಬೆಂಬಲವಿಲ್ಲ.' : 'Speech recognition is not supported in your browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.lang = isKn ? 'kn-IN' : 'en-US';
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSpeechSynthesis = (msgId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking === msgId) {
        window.speechSynthesis.cancel();
        setIsSpeaking(null);
        return;
      }
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/\*\*/g, '').replace(/#/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = isKn ? 'kn-IN' : 'en-US';
      utterance.rate = 0.92;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(null);
      utterance.onerror = () => setIsSpeaking(null);
      setIsSpeaking(msgId);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleActionClick = (actionType: string, targetId?: string) => {
    if (actionType.includes('GRAPH') || actionType.includes('NETWORK')) {
      onNavigateToTab('network', targetId || 'SUS-001');
    } else if (actionType.includes('MAP') || actionType.includes('HOTSPOT')) {
      onNavigateToTab('map', targetId);
    } else if (actionType.includes('ANALYTICS') || actionType.includes('PREDICT')) {
      onNavigateToTab('prediction', targetId);
    } else if (actionType.includes('PROFILER')) {
      onNavigateToTab('profiler', targetId);
    } else {
      onNavigateToTab('network', targetId);
    }
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: 'USR-' + Date.now(),
      sender: 'user',
      textEng: query,
      textKn: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse = processUserQuery(query, language);
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
      setExpandedXaiId(aiResponse.id);
    }, 900);
  };

  return (
    <div className="max-w-[860px] mx-auto px-6 py-6 flex flex-col h-[calc(100vh-80px)]">
      {/* ── Top Banner ── */}
      <div className="card !rounded-[var(--radius-2xl)] p-5 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--accent-muted)] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.8} />
          </div>
          <div>
            <h2 className="text-[13px] font-bold text-[var(--text-primary)] flex items-center gap-2">
              <span>{isKn ? 'ಸರ್ವಜ್ಞ ತನಿಖಾ ಸಹಾಯಕಿ' : 'Conversational AI'}</span>
              <span className="badge badge-accent">XAI</span>
            </h2>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
              {isKn
                ? '೧೧೦೦+ ಠಾಣೆಗಳ ದೂರು ದಾಖಲೆಗಳನ್ನು ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ.'
                : 'Query 1,100+ police stations in natural language with XAI lineage.'}
            </p>
          </div>
        </div>
        <span className="badge badge-accent hidden sm:flex">
          {currentUser.role}
        </span>
      </div>

      {/* ── Chat Stream ── */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1 mb-5">
        {messages.map((msg, msgIdx) => {
          const isUser = msg.sender === 'user';
          const isXaiExpanded = expandedXaiId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fade-in`}
              style={{ animationDelay: `${msgIdx * 50}ms` }}
            >
              {/* Sender label */}
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-disabled)] mb-1.5 px-1">
                <span>{isUser ? currentUser.name : 'Sarvajnya'}</span>
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message bubble */}
              <div
                className={`max-w-[640px] rounded-[var(--radius-2xl)] p-5 transition-all duration-200 ${
                  isUser
                    ? 'bg-[var(--accent-muted)] border border-[rgba(200,164,78,0.12)] rounded-tr-[var(--radius-sm)]'
                    : 'card !rounded-tl-[var(--radius-sm)]'
                }`}
              >
                {msg.imageUrl && (
                  <img 
                    src={msg.imageUrl} 
                    alt="Subject Photo" 
                    className="float-right ml-4 mb-2 w-24 h-24 rounded-[var(--radius-xl)] border border-[var(--border-default)] object-cover shadow-md bg-[var(--surface-sunken)]"
                  />
                )}
                <div className="text-[13px] leading-relaxed whitespace-pre-line text-[var(--text-primary)]">
                  {(isKn ? msg.textKn : msg.textEng).split(/(\*\*.*?\*\*)/g).map((part, i) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={i} className="text-[var(--accent)]">{part.slice(2, -2)}</strong>;
                    }
                    return <span key={i}>{part}</span>;
                  })}
                </div>

                {/* AI action bar */}
                {!isUser && (
                  <div className="mt-4 pt-3 border-t border-[var(--border-default)] flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleSpeechSynthesis(msg.id, isKn ? msg.textKn : msg.textEng)}
                      className={`btn-ghost !text-[10px] !py-1.5 !px-2.5 ${
                        isSpeaking === msg.id ? 'animate-pulse-soft !border-[var(--accent)] !text-[var(--accent)]' : ''
                      }`}
                    >
                      {isSpeaking === msg.id
                        ? <VolumeX className="w-3 h-3" strokeWidth={1.8} />
                        : <Volume2 className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.8} />}
                      <span>{isSpeaking === msg.id ? (isKn ? 'ನಿಲ್ಲಿಸು' : 'Stop') : (isKn ? 'ಓದು' : 'Listen')}</span>
                    </button>

                    {msg.suggestedActions?.map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleActionClick(action.type, action.targetId)}
                        className="btn-primary !text-[10px] !py-1.5 !px-3"
                      >
                        <ExternalLink className="w-3 h-3" strokeWidth={2} />
                        <span>{isKn ? action.labelKn : action.labelEng}</span>
                        <ArrowRight className="w-3 h-3" strokeWidth={2} />
                      </button>
                    ))}

                    <button
                      onClick={() => onExportPdf(msg)}
                      className="btn-ghost !text-[10px] !py-1.5 !px-2.5"
                    >
                      <FileText className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.8} />
                      <span>{isKn ? 'ವರದಿ PDF' : 'PDF'}</span>
                    </button>
                  </div>
                )}

                {/* XAI Accordion */}
                {!isUser && msg.xaiAudit && (
                  <div className="mt-3">
                    <button
                      onClick={() => setExpandedXaiId(isXaiExpanded ? null : msg.id)}
                      className="w-full flex items-center justify-between p-3 rounded-[var(--radius-lg)] bg-[var(--surface-base)] border border-[var(--border-default)] text-[11px] text-[var(--text-secondary)] cursor-pointer transition-colors hover:border-[var(--border-hover)]"
                    >
                      <div className="flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.8} />
                        <span className="font-semibold">{isKn ? 'ನಿಜದ ಹೆಜ್ಜೆ (XAI Audit)' : 'XAI Rationale'}</span>
                        <span className="badge badge-success">{msg.xaiAudit.confidenceScore}%</span>
                      </div>
                      {isXaiExpanded ? <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.8} /> : <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.8} />}
                    </button>

                    {isXaiExpanded && (
                      <div className="mt-2 p-4 rounded-[var(--radius-lg)] bg-[var(--surface-base)] border border-[var(--border-default)] space-y-4 animate-fade-in">
                        {/* Reasoning */}
                        <div>
                          <p className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <ShieldCheck className="w-3 h-3" strokeWidth={1.8} />
                            <span>{isKn ? 'ತಾರ್ಕಿಕ ಹಂತಗಳು' : 'Reasoning Chain'}</span>
                          </p>
                          <ul className="space-y-1.5">
                            {(isKn ? msg.xaiAudit.reasoningStepsKn : msg.xaiAudit.reasoningStepsEng).map((step, idx) => (
                              <li key={idx} className="text-[12px] text-[var(--text-secondary)] flex items-start gap-2">
                                <span className="text-[var(--text-disabled)] font-mono text-[10px] mt-0.5 shrink-0">{idx + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* SQL */}
                        <div>
                          <p className="text-[10px] font-semibold text-[var(--semantic-info)] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Code className="w-3 h-3" strokeWidth={1.8} />
                            <span>SQL</span>
                          </p>
                          <pre className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-raised)] text-[var(--semantic-info)] text-[11px] overflow-x-auto border border-[var(--border-default)] font-mono leading-relaxed">
                            {msg.xaiAudit.sqlTranslation}
                          </pre>
                        </div>

                        {/* Cypher */}
                        <div>
                          <p className="text-[10px] font-semibold text-[var(--semantic-success)] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Layers className="w-3 h-3" strokeWidth={1.8} />
                            <span>Cypher</span>
                          </p>
                          <pre className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-raised)] text-[var(--semantic-success)] text-[11px] overflow-x-auto border border-[var(--border-default)] font-mono leading-relaxed">
                            {msg.xaiAudit.cypherGraphQuery}
                          </pre>
                        </div>

                        {/* Footer */}
                        <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between text-[10px] text-[var(--text-disabled)]">
                          <span>Sources: <span className="text-[var(--text-tertiary)]">{msg.xaiAudit.datasetSources.join(', ')}</span></span>
                          <span className="font-mono text-[var(--accent)]">{msg.xaiAudit.auditHash}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-[var(--text-tertiary)] text-[11px] p-2 animate-fade-in">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" strokeWidth={1.8} />
            <span>{isKn ? 'ಸರ್ವಜ್ಞ ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...' : 'Thinking...'}</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* ── Suggested Prompts ── */}
      <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-1">
        {SAMPLE_SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(isKn ? prompt.kn : prompt.eng)}
            className="card-interactive !rounded-[var(--radius-full)] !px-4 !py-2 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap shrink-0"
          >
            <Zap className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.8} />
            <span>{isKn ? prompt.kn : prompt.eng}</span>
          </button>
        ))}
      </div>

      {/* ── Input Bar ── */}
      <div className="card !rounded-[var(--radius-2xl)] p-2 flex items-center gap-2">
        <button
          onClick={toggleVoiceInput}
          className={`p-3 rounded-[var(--radius-lg)] transition-all duration-200 cursor-pointer ${
            isListening
              ? 'bg-[var(--semantic-danger)] text-white animate-pulse-soft'
              : 'bg-[var(--surface-base)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] border border-[var(--border-default)]'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" strokeWidth={1.8} /> : <Mic className="w-5 h-5" strokeWidth={1.8} />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder={isKn ? 'ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ...' : 'Ask Sarvajnya anything...'}
          className="flex-1 bg-transparent px-3 py-2 text-[13px] text-[var(--text-primary)] placeholder-[var(--text-disabled)] focus:outline-none"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim()}
          className="btn-primary !rounded-[var(--radius-lg)] !px-5 !py-3"
        >
          <span className="hidden sm:inline">{isKn ? 'ಕೇಳು' : 'Send'}</span>
          <Send className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};
