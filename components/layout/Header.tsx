
import React from 'react';

const SunIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
);
const MoonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
);
const MenuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
);

interface HeaderProps {
    onToggleTheme: () => void;
    isDarkMode: boolean;
    onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleTheme, isDarkMode, onToggleSidebar }) => {
    return (
        <header className="flex items-center justify-between h-20 px-6 bg-card border-b border-border">
            <button onClick={onToggleSidebar} className="p-2 rounded-md hover:bg-secondary">
                <MenuIcon />
            </button>
            <div className="flex items-center space-x-4">
                <button onClick={onToggleTheme} className="p-2 rounded-md hover:bg-secondary">
                    {isDarkMode ? <SunIcon /> : <MoonIcon />}
                </button>
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                    A
                </div>
            </div>
        </header>
    );
};

export default Header;
