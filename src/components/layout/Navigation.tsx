import React from 'react';
import { AiChatIcon, AuditIcon } from '../Icons.tsx';

interface NavigationProps {
    activeTab: 'chat' | 'checker';
    onTabChange: (tab: 'chat' | 'checker') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
    return (
        <nav className="btm-nav btm-nav-md border-t border-base-300 bg-base-100 z-50">
            <button
                className={activeTab === 'chat' ? 'active !text-black !border-black' : 'text-gray-400'}
                onClick={() => onTabChange('chat')}
            >
                <div className="w-6 h-6">
                    <AiChatIcon active={activeTab === 'chat'} />
                </div>
                <span className={`btm-nav-label text-xs ${activeTab === 'chat' ? 'text-black font-bold' : ''}`}>
                    Чатик для вопросов
                </span>
            </button>
            <button
                className={activeTab === 'checker' ? 'active !text-black !border-black' : 'text-gray-400'}
                onClick={() => onTabChange('checker')}
            >
                <div className="w-6 h-6">
                    <AuditIcon active={activeTab === 'checker'} />
                </div>
                <span className={`btm-nav-label text-xs ${activeTab === 'checker' ? 'text-black font-bold' : ''}`}>
                    Проверить код
                </span>
            </button>
        </nav>
    );
};

export default Navigation;
