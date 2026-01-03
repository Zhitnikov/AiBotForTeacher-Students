import React from 'react';
import { LogoIcon, HistoryIcon } from '../Icons.tsx';

interface HeaderProps {
    onShowHistory: () => void;
}

const Header: React.FC<HeaderProps> = ({ onShowHistory }) => {
    return (
        <header className="navbar bg-black text-white shadow-lg px-4 py-3 sticky top-0 z-50 min-h-[72px]">
            <div className="flex-1">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 p-2 bg-neutral-800 rounded-xl text-white shadow-inner">
                        <LogoIcon />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold leading-tight">WebPro Coach</h1>
                        <p className="text-xs opacity-70">AI Teaching Assistant</p>
                    </div>
                </div>
            </div>
            <div className="flex-none gap-2">
                <button
                    className="btn btn-ghost btn-circle text-white hover:bg-neutral-800 transition-colors"
                    onClick={onShowHistory}
                    title="История запросов"
                >
                    <HistoryIcon className="w-7 h-7" />
                </button>
            </div>
        </header>
    );
};

export default Header;
