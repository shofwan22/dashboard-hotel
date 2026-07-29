import { useState, useEffect } from 'react';
import { Moon, Sun, Bell, LayoutDashboard } from 'lucide-react';
import { Card } from '../common/Card';

interface HeaderProps {
  audioEnabled: boolean;
  onToggleAudio: () => void;
}

export function Header({ audioEnabled, onToggleAudio }: HeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });
  
  const [currentDateStr, setCurrentDateStr] = useState('');

  useEffect(() => {
    // Force light mode by default to match clean light theme specs
    document.documentElement.classList.remove('dark');
    setIsDarkMode(false);

    const formattedDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date());
    setCurrentDateStr(`Today, ${formattedDate}`);
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  return (
    <Card className="p-4 sm:p-5 flex flex-row items-center justify-between gap-4">
      {/* Brand & Page Info */}
      <div className="flex items-center gap-3.5">
        <div className="icon-badge-warm h-10 w-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
          <LayoutDashboard className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Hotel Dashboard
            </h1>
            <span className="relative flex h-2.5 w-2.5 ml-1">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Live</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {currentDateStr || 'Today, Jul 29'} · Hotel Service Operations
          </p>
        </div>
      </div>

      {/* Quick Tools */}
      <div className="flex items-center gap-2.5 text-xs">
        {/* Audio Alert Toggle */}
        <div className="group relative">
          <button
            onClick={onToggleAudio}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              audioEnabled
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap pointer-events-none z-50">
            {audioEnabled ? 'Mute Sound Alerts' : 'Unmute Sound Alerts'}
          </span>
        </div>

        {/* Dark Mode Toggle */}
        <div className="group relative">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap pointer-events-none z-50">
            {isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </span>
        </div>
      </div>
    </Card>
  );
}
