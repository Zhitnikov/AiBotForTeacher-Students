import React, { useState, useRef } from 'react';
import { User, Bot, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import type { Message } from '../../types';

const CodeBlock = ({ children }: { children: any }) => {
    const [copied, setCopied] = useState(false);
    const codeRef = useRef<HTMLElement>(null);

    const handleCopy = () => {
        const text = codeRef.current?.innerText || '';
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group">
            <button
                onClick={handleCopy}
                className="absolute right-2 top-2 p-1.5 rounded-md bg-neutral-700 text-white hover:bg-neutral-600 transition-colors z-10"
                title="Скопировать код"
            >
                {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
            </button>
            <pre className="!bg-[#1a1a1a] !p-4 rounded-lg my-2 overflow-x-auto border border-neutral-800 shadow-inner">
                <code ref={codeRef} className="text-sm font-mono text-gray-300">
                    {children}
                </code>
            </pre>
        </div>
    );
};

interface MessageItemProps {
    message: Message;
    index: number;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, index }) => {
    const isUser = message.role === 'user';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`chat ${isUser ? 'chat-end' : 'chat-start'}`}
        >
            <div className="chat-image avatar">
                <div className="w-10 rounded-full bg-neutral text-neutral-content flex items-center justify-center shadow-sm">
                    {isUser ? <User size={20} /> : <Bot size={20} />}
                </div>
            </div>
            <div className={`chat-bubble shadow-sm max-w-[95%] ${isUser ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'
                }`}>
                <div className="prose prose-sm max-w-none prose-pre:p-0 prose-pre:bg-transparent">
                    <ReactMarkdown
                        components={{
                            code({ node, inline, children, ...props }: any) {
                                return !inline ? (
                                    <CodeBlock>{children}</CodeBlock>
                                ) : (
                                    <code className="bg-gray-100 px-1 rounded text-primary font-mono" {...props}>
                                        {children}
                                    </code>
                                );
                            }
                        }}
                    >
                        {message.text}
                    </ReactMarkdown>
                </div>
            </div>
        </motion.div>
    );
};

export default MessageItem;
