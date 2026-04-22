import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({ messages, isLoading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center font-bold text-2xl mb-6"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                color: '#fff',
                boxShadow: '0 8px 40px var(--accent-glow)',
              }}
            >
              KV
            </div>
            <h1 className="text-3xl font-bold mb-2 gradient-text">Khizra-Verse Chatbot</h1>
            <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
              Powered by Groq · Llama 3.1 · Ultra Fast AI
            </p>
            <p className="text-xs mb-8" style={{ color: 'var(--text-muted)' }}>
              Ask anything, upload files, or use your voice 🎤
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {['Explain machine learning', 'Write Python code', 'Summarize a topic', 'Help me brainstorm'].map(s => (
                <span key={s} className="px-3 py-1.5 rounded-full text-xs cursor-default"
                  style={{ background: 'var(--accent-light)', color: 'var(--accent)', border: '1px solid var(--accent-glow)', fontFamily: 'var(--font-mono)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}