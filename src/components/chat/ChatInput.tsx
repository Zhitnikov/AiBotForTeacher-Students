import React, { useRef } from 'react';
import { Send, Paperclip, X, FileCode } from 'lucide-react';
import type { Attachment } from '../../types';

interface ChatInputProps {
    input: string;
    setInput: (value: string) => void;
    loading: boolean;
    onSend: () => void;
    attachments: Attachment[];
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveAttachment: (index: number) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
    input,
    setInput,
    loading,
    onSend,
    attachments,
    onFileChange,
    onRemoveAttachment,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    return (
        <div className="p-4 bg-white border-t border-gray-200 pb-8">
            {attachments.length > 0 && (
                <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
                    {attachments.map((file, idx) => (
                        <div key={idx} className="badge badge-neutral gap-2 py-3 px-3 h-auto">
                            <FileCode size={14} />
                            <span className="text-xs truncate max-w-[100px]">{file.name}</span>
                            <button
                                onClick={() => onRemoveAttachment(idx)}
                                className="hover:text-error transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="join w-full">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={onFileChange}
                    className="hidden"
                    multiple
                />
                <button
                    className="btn btn-ghost join-item px-3 text-gray-500 hover:text-black"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                >
                    <Paperclip size={20} />
                </button>
                <input
                    type="text"
                    className="input input-bordered join-item w-full bg-gray-50 focus:outline-none focus:border-gray-400 transition-all border-gray-300"
                    style={{ boxShadow: 'none' }}
                    placeholder="Задайте вопрос..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                />
                <button
                    className="btn bg-black hover:bg-neutral-800 text-white border-none join-item px-6"
                    onClick={onSend}
                    disabled={loading || (!input.trim() && attachments.length === 0)}
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
};

export default ChatInput;
