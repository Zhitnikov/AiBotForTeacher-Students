import React from 'react';
import { Trash2 } from 'lucide-react';
import type { ChatSession } from '../../types';

interface HistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    history: ChatSession[];
    currentSessionId: string | null;
    onLoadSession: (session: ChatSession) => void;
    onDeleteSession: (id: string, e: React.MouseEvent) => void;
    onStartNewChat: () => void;
}

const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
    isOpen,
    onClose,
    history,
    currentSessionId,
    onLoadSession,
    onDeleteSession,
    onStartNewChat,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-[60] flex justify-end backdrop-blur-sm" onClick={onClose}>
            <div
                className="w-80 h-full bg-white shadow-2xl flex flex-col animate-slide-left"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="font-bold text-xl text-black">История</h2>
                    <button className="btn btn-sm btn-circle btn-ghost text-gray-400 hover:text-black" onClick={onClose}>✕</button>
                </div>

                <div className="p-5">
                    <button
                        className="btn btn-neutral btn-block gap-3 h-12 rounded-xl shadow-md hover:shadow-lg transition-all"
                        onClick={onStartNewChat}
                    >
                        Создать новый чат
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3 pt-2">
                    {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                            <p className="text-sm">История пуста</p>
                        </div>
                    ) : (
                        history.map(session => (
                            <div
                                key={session.id}
                                className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] group relative ${currentSessionId === session.id
                                    ? 'border-black bg-gray-50 ring-1 ring-black shadow-sm'
                                    : 'border-gray-100 bg-white hover:border-gray-300 shadow-sm'
                                    }`}
                                onClick={() => onLoadSession(session)}
                            >
                                <div className="flex justify-between items-start gap-4">
                                    <p className={`text-sm font-semibold line-clamp-2 flex-1 ${currentSessionId === session.id ? 'text-black' : 'text-gray-700'
                                        }`}>
                                        {session.title}
                                    </p>
                                    <button
                                        className="btn btn-xs btn-circle btn-ghost text-gray-300 hover:text-error hover:bg-error/10"
                                        onClick={(e) => onDeleteSession(session.id, e)}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                                        {new Date(session.date).toLocaleDateString([], { day: 'numeric', month: 'short' })} • {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryDrawer;
