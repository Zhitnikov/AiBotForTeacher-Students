import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MessageList from './chat/MessageList';
import ChatInput from './chat/ChatInput';
import type { Message, Attachment } from '../types';

const API_BASE = 'http://localhost:3001/api';

interface ChatProps {
    sessionId: string | null;
    initialMessages: Message[];
    onSave: (messages: Message[]) => void;
}

const Chat: React.FC<ChatProps> = ({ sessionId, initialMessages, onSave }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialMessages.length > 0) {
            setMessages(initialMessages);
        } else {
            setMessages([
                { role: 'model', text: 'Привет! Я профессор Карен. Готов разобрать ваш код или ответить на любые вопросы по разработке. Что учим сегодня?' }
            ]);
        }
        setAttachments([]);
    }, [sessionId, initialMessages]);

    useEffect(() => {
        if (messages.some(m => m.role === 'user')) {
            onSave(messages);
        }
    }, [messages, onSave]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        Array.from(files).forEach(file => {
            if (attachments.length >= 5) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                setAttachments(prev => [...prev, {
                    name: file.name,
                    type: file.type,
                    content: result
                }]);
            };

            if (file.type.startsWith('image/') || file.name.endsWith('.zip')) {
                reader.readAsDataURL(file);
            } else {
                reader.readAsText(file);
            }
        });

        e.target.value = '';
    };

    const handleSend = async () => {
        if ((!input.trim() && attachments.length === 0) || loading) return;

        const userMessage = input;
        const currentAttachments = [...attachments];

        setInput('');
        setAttachments([]);

        let displayMessage = userMessage;
        if (currentAttachments.length > 0) {
            displayMessage += `\n\n*(Прикреплено файлов: ${currentAttachments.map(a => a.name).join(', ')})*`;
        }

        setMessages(prev => [...prev, { role: 'user', text: displayMessage }]);
        setLoading(true);

        try {
            const chatHistory = messages.map(m => ({
                role: m.role,
                parts: [{ text: m.text }]
            }));

            const res = await axios.post(`${API_BASE}/chat`, {
                message: userMessage,
                attachments: currentAttachments,
                history: chatHistory.slice(-10)
            });

            setMessages(prev => [...prev, { role: 'model', text: res.data.text }]);
        } catch (err: any) {
            console.error('SEND ERROR:', err);
            const errorMsg = err.response?.data?.error || err.message || 'Ошибка сети';
            setMessages(prev => [...prev, { role: 'model', text: `⚠️ [Ошибка]: ${errorMsg}. Проверьте, запущен ли сервер на порту 3001.` }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-128px)] bg-base-200">
            <MessageList messages={messages} loading={loading} />

            <ChatInput
                input={input}
                setInput={setInput}
                loading={loading}
                onSend={handleSend}
                attachments={attachments}
                onFileChange={handleFileChange}
                onRemoveAttachment={(i) => setAttachments(p => p.filter((_, idx) => idx !== i))}
            />
        </div>
    );
};

export default Chat;
