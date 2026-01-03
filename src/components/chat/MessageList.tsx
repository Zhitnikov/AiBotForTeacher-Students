import React, { useRef, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import MessageItem from './MessageItem';
import type { Message } from '../../types';

interface MessageListProps {
    messages: Message[];
    loading: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, loading }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pt-6">
            <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                    <MessageItem key={i} message={m} index={i} />
                ))}
            </AnimatePresence>

            {loading && (
                <div className="chat chat-start">
                    <div className="chat-bubble bg-white text-gray-500 opacity-70 flex items-center gap-2 shadow-sm">
                        <Loader2 size={16} className="animate-spin" />
                        Профессор Карен печатает...
                    </div>
                </div>
            )}
            <div ref={scrollRef} />
        </div>
    );
};

export default MessageList;
