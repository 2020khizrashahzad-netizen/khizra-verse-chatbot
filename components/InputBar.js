import { useState, useRef, useEffect, useCallback } from 'react';
import useVoiceInput from '../utils/useVoiceInput';

export default function InputBar({ onSend, isLoading }) {
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const { isListening, startListening, stopListening, supported } = useVoiceInput({
    onTranscript: (t) => setText(prev => prev ? `${prev} ${t}` : t),
  });

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, [text]);

  const handleSend = useCallback(() => {
    if (isLoading || (!text.trim() && !selectedFile)) return;
    onSend(text.trim(), selectedFile);
    setText('');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [text, selectedFile, isLoading, onSend]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const canSend = (text.trim() || selectedFile) && !isLoading;

  return (
    <div className="shrink-0 px-4 py-3" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
      <div className="max-w-3xl mx-auto">
        {selectedFile && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-xl text-xs"
            style={{ background: 'var(--accent-light)', border: '1px solid var(--accent-glow)', color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            📎 <span className="flex-1 truncate">{selectedFile.name}</span>
            <button onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>✕</button>
          </div>
        )}

        {isListening && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-xl text-xs"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>
            <span className="w-2 h-2 rounded-full bg-red-500 recording-pulse inline-block" />
            Listening… speak now
          </div>
        )}

        <div
          className="flex items-end gap-2 p-2 rounded-2xl input-glow transition-all"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', backdropFilter: 'blur(16px)' }}
        >
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="p-2.5 rounded-xl shrink-0 hover:scale-110 transition-all"
            style={{ background: 'var(--accent-light)', color: 'var(--accent)', border: '1px solid var(--border)' }}
            title="Upload PDF, image, or text file"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
          </button>
          <input ref={fileInputRef} type="file" accept=".pdf,.txt,.png,.jpg,.jpeg,.gif,.webp"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="hidden" />

          <textarea
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask Khizra-Verse anything… or 🎤 speak"
            rows={1}
            disabled={isLoading}
            className="flex-1 resize-none bg-transparent text-sm outline-none leading-relaxed py-1.5 px-1"
            style={{ color: 'var(--text-primary)', caretColor: 'var(--accent)', fontFamily: 'var(--font-main)', maxHeight: '160px' }}
          />

          {supported && (
            <button
              onClick={() => isListening ? stopListening() : startListening()}
              disabled={isLoading}
              className={`p-2.5 rounded-xl shrink-0 hover:scale-110 transition-all ${isListening ? 'recording-pulse' : ''}`}
              style={{
                background: isListening ? '#ef4444' : 'var(--accent-light)',
                color: isListening ? '#fff' : 'var(--accent)',
                border: '1px solid var(--border)',
              }}
            >
              {isListening ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
              )}
            </button>
          )}

          <button
            onClick={handleSend}
            disabled={!canSend}
            className="p-2.5 rounded-xl shrink-0 transition-all"
            style={{
              background: canSend ? 'linear-gradient(135deg, var(--accent), var(--accent2))' : 'var(--accent-light)',
              color: canSend ? '#fff' : 'var(--text-muted)',
              cursor: canSend ? 'pointer' : 'not-allowed',
            }}
          >
            {isLoading ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin">
                <circle cx="12" cy="12" r="10" strokeOpacity="0.2"/>
                <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            )}
          </button>
        </div>

        <p className="text-center text-xs mt-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Enter to send · Shift+Enter new line{supported ? ' · 🎤 Voice ready' : ''}
        </p>
      </div>
    </div>
  );
}