import { useState } from 'react';

export default function MessageBubble({ message }) {
  if (message.role === 'user') return <UserBubble message={message} />;
  return <AIBubble message={message} />;
}

function UserBubble({ message }) {
  return (
    <div className="flex justify-end animate-slide-up">
      <div className="max-w-[80%] flex flex-col items-end gap-1">
        {message.fileName && (
          <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg mb-1"
            style={{ background: 'var(--accent-light)', color: 'var(--accent)', border: '1px solid var(--accent-glow)', fontFamily: 'var(--font-mono)' }}>
            📎 {message.fileName}
          </div>
        )}
        <div
          className="px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))', color: '#fff', wordBreak: 'break-word' }}
        >
          {message.content}
        </div>
        <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

function AIBubble({ message }) {
  const [expanded, setExpanded] = useState(true);
  const data = message.content;

  if (typeof data === 'string') {
    return (
      <div className="flex justify-start animate-slide-up">
        <div className="max-w-[85%] px-4 py-3 rounded-2xl text-sm glass" style={{ color: 'var(--text-primary)' }}>
          {data}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-slide-up">
      <div className="max-w-[85%] w-full">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))', color: '#fff' }}>
            KV
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            Khizra-Verse AI
          </span>
        </div>

        <div className="rounded-2xl overflow-hidden glass" style={{ boxShadow: 'var(--shadow)' }}>
          <div
            className="px-4 py-3 flex items-start justify-between gap-2 cursor-pointer"
            style={{ background: 'var(--accent-light)', borderBottom: expanded ? '1px solid var(--border)' : 'none' }}
            onClick={() => setExpanded(e => !e)}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>{data.summary}</p>
            <span style={{ color: 'var(--accent)', fontSize: 12, transform: expanded ? 'rotate(0deg)' : 'rotate(180deg)', display: 'inline-block', transition: 'transform 0.2s' }}>▲</span>
          </div>

          {expanded && (
            <div className="px-4 py-4 space-y-4">
              {data.key_points?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest mb-2"
                    style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    Key Points
                  </div>
                  <ul className="space-y-2">
                    {data.key_points.map((pt, i) => (
                      <li key={i} className="text-sm key-point" style={{ color: 'var(--text-secondary)' }}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div style={{ borderTop: '1px solid var(--border)' }} />
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest mb-2"
                  style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  Detailed Answer
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>
                  {data.detailed_answer}
                </p>
              </div>
            </div>
          )}
        </div>

        <span className="text-xs mt-1 block pl-1" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

function formatTime(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
}