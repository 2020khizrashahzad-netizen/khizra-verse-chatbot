import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ChatWindow from '../components/ChatWindow';
import InputBar from '../components/InputBar';

export default function Home() {
  const [chats, setChats] = useState([
    { id: uuidv4(), title: 'New Chat', messages: [] }
  ]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];

  const handleNewChat = useCallback(() => {
    const newChat = { id: uuidv4(), title: 'New Chat', messages: [] };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setSidebarOpen(false);
  }, []);

  const handleDeleteChat = useCallback((chatId) => {
    setChats(prev => {
      const updated = prev.filter(c => c.id !== chatId);
      if (chatId === (activeChatId || chats[0]?.id)) {
        if (updated.length > 0) setActiveChatId(updated[0].id);
        else {
          const fresh = { id: uuidv4(), title: 'New Chat', messages: [] };
          setActiveChatId(fresh.id);
          return [fresh];
        }
      }
      return updated;
    });
  }, [activeChatId, chats]);

  const handleSend = useCallback(async (text, file = null) => {
    if (!text.trim() && !file) return;
    if (isLoading) return;

    const currentChatId = activeChatId || chats[0].id;

    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: text,
      fileName: file?.name || null,
      timestamp: new Date().toISOString(),
    };

    setChats(prev => prev.map(chat => {
      if (chat.id !== currentChatId) return chat;
      return {
        ...chat,
        title: chat.messages.length === 0 ? (text.slice(0, 45) || file?.name || 'New Chat') : chat.title,
        messages: [...chat.messages, userMsg],
      };
    }));

    setIsLoading(true);

    try {
      let response;
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('message', text || `Analyze: ${file.name}`);
        response = await axios.post('/api/chat', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await axios.post('/api/chat', { message: text });
      }

      const aiMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: response.data,
        timestamp: new Date().toISOString(),
      };

      setChats(prev => prev.map(chat => {
        if (chat.id !== currentChatId) return chat;
        return { ...chat, messages: [...chat.messages, aiMsg] };
      }));

    } catch (err) {
      const errMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: {
          summary: 'Something went wrong.',
          key_points: [],
          detailed_answer: err.response?.data?.error || err.message || 'Could not connect to AI. Check your API key in .env.local',
        },
        isError: true,
        timestamp: new Date().toISOString(),
      };
      setChats(prev => prev.map(chat => {
        if (chat.id !== currentChatId) return chat;
        return { ...chat, messages: [...chat.messages, errMsg] };
      }));
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId, chats, isLoading]);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar
        chats={chats}
        activeChatId={activeChatId || chats[0]?.id}
        onSelectChat={(id) => { setActiveChatId(id); setSidebarOpen(false); }}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 md:hidden"
          style={{ background: 'rgba(0,0,0,0.6)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-col flex-1 min-w-0 h-full">
        <Header onMenuClick={() => setSidebarOpen(true)} chatTitle={activeChat?.title} />
        <div className="flex-1 overflow-hidden">
          <ChatWindow messages={activeChat?.messages || []} isLoading={isLoading} />
        </div>
        <InputBar onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
}