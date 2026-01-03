export const LogoIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M12 2L4 7V17L12 22L20 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 10L7 12L9 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 10L17 12L15 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 9L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const AiChatIcon = ({ className, active }: { className?: string; active?: boolean }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill={active ? "currentColor" : "none"} fillOpacity="0.1" />
        <path d="M8 12C8 12 9 9 12 9C15 9 16 12 16 12C16 12 15 15 12 15C9 15 8 12 8 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <path d="M12 18V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 4V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

export const AuditIcon = ({ className, active }: { className?: string; active?: boolean }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2" fill={active ? "currentColor" : "none"} fillOpacity="0.1" />
        <path d="M8 9H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 13H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 17H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="17" r="4" fill="white" stroke="currentColor" strokeWidth="1.5" />
        <path d="M19 19L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

export const HistoryIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3.05 11C3.5186 7.64188 6.0768 4.90835 9.42152 4.19515C12.7663 3.48196 16.1428 4.94584 17.83 7.85L19 7M19 7V3M19 7H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20.95 13C20.4814 16.3581 17.9232 19.0916 14.5785 19.8049C11.2337 20.518 7.85717 19.0542 6.17 16.15L5 17M5 17V21M5 17H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
