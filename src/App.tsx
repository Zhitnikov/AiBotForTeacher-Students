import React, { useState, useEffect, useCallback, useRef } from 'react';
import Chat from './components/Chat';
import Checker from './components/Checker';
import Header from './components/layout/Header';
import Navigation from './components/layout/Navigation';
import HistoryDrawer from './components/history/HistoryDrawer';
import { initTelegram } from './telegram';
import type { ChatSession } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'checker'>('chat');
  const [history, setHistory] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [sessionKey, setSessionKey] = useState<string>(Date.now().toString());
  const [showHistory, setShowHistory] = useState(false);

  const sessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    sessionIdRef.current = currentSessionId;
  }, [currentSessionId]);

  useEffect(() => {
    initTelegram();
    const saved = localStorage.getItem('karen_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveSession = useCallback((messages: any[]) => {
    if (messages.length === 0) return;

    const userMsg = messages.find((m: any) => m.role === 'user')?.text || 'Новый чат';
    const title = userMsg.substring(0, 40) + (userMsg.length > 40 ? '...' : '');
    const now = Date.now();

    setHistory(prev => {
      let targetId = sessionIdRef.current;
      const newHistory = [...prev];

      if (targetId) {
        const idx = newHistory.findIndex(h => h.id === targetId);
        if (idx !== -1) {
          newHistory[idx] = { ...newHistory[idx], messages, date: now };
        }
      } else {
        const id = now.toString();
        newHistory.unshift({ id, title, messages, date: now });
        setCurrentSessionId(id);
      }

      localStorage.setItem('karen_history', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const loadSession = useCallback((session: ChatSession) => {
    setCurrentSessionId(session.id);
    setSessionKey(Date.now().toString());
    setShowHistory(false);
    setActiveTab('chat');
  }, []);

  const deleteSession = useCallback((id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setHistory(prev => {
      const filtered = prev.filter(h => h.id !== id);
      localStorage.setItem('karen_history', JSON.stringify(filtered));
      return filtered;
    });

    setCurrentSessionId(prev => (prev === id ? null : prev));
  }, []);

  const startNewChat = useCallback(() => {
    setCurrentSessionId(null);
    setSessionKey(Date.now().toString());
    setShowHistory(false);
  }, []);

  return (
    <div className="min-h-screen bg-base-100 flex flex-col font-sans relative overflow-hidden">
      <Header onShowHistory={() => setShowHistory(true)} />

      <HistoryDrawer
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        currentSessionId={currentSessionId}
        onLoadSession={loadSession}
        onDeleteSession={deleteSession}
        onStartNewChat={startNewChat}
      />

      <main className="flex-1 overflow-hidden">
        {activeTab === 'chat' ? (
          <Chat
            key={sessionKey}
            sessionId={currentSessionId}
            onSave={saveSession}
            initialMessages={history.find(h => h.id === currentSessionId)?.messages || []}
          />
        ) : (
          <Checker />
        )}
      </main>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default App;
