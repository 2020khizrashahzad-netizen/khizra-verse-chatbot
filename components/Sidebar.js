export default function Sidebar({ chats, activeChatId, onSelectChat, onNewChat, onDeleteChat, isOpen, onClose }) {
  return (
    <aside
      className={`fixed md:relative z-30 md:z-auto flex flex-col h-full transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} w-[260px] shrink-0`}
      style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between px-4 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <div>
          <div className="font-bold text-base gradient-text">Khizra-Verse</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Powered by Groq</div>
        </div>
        <button onClick={onClose} className="md:hidden p-1 rounded" style={{ color: 'var(--text-muted)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="px-3 pt-3 pb-1">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-95"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))', color: '#fff' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Chat
        </button>
      </div>

      <div className="px-4 py-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
        Chat History
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {chats.map(chat => (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className="group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
            style={{
              background: chat.id === activeChatId ? 'var(--accent-light)' : 'transparent',
              border: chat.id === activeChatId ? '1px solid var(--accent-glow)' : '1px solid transparent',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0"
              style={{ color: chat.id === activeChatId ? 'var(--accent)' : 'var(--text-muted)' }}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span className="flex-1 text-sm truncate"
              style={{ color: chat.id === activeChatId ? 'var(--accent)' : 'var(--text-secondary)', fontWeight: chat.id === activeChatId ? 500 : 400 }}>
              {chat.title}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      <div className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)', fontFamily: 'var(--font-mono)' }}>
        llama-3.1-70b-versatile
      </div>
    </aside>
  );
}