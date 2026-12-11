import React, { useState } from 'react';
import { LanguageCode, ThemeMode } from '../types';
import { translations } from '../i18n';
import { useTheme } from '../context/ThemeContext';
import { Search, Calendar, Moon, Sun, Monitor, Download } from 'lucide-react';

interface HeaderProps {
  onSearchQuery: (query: string) => void;
  lang: LanguageCode;
  onExportPdf: () => void;
  onExportCsv: () => void;
  onSyncCalendar: () => void;
  calendarSyncing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onSearchQuery,
  lang,
  onExportPdf,
  onExportCsv,
  onSyncCalendar,
  calendarSyncing
}) => {
  const t = translations[lang] || translations.pt;
  const { mode, setMode } = useTheme();
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchQuery(searchInput.trim());
    }
  };

  return (
    <header className="h-14 shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between transition-colors z-30">
      <div className="flex items-center space-x-4">
        <h1 className="text-lg font-bold text-[#4f4f4f] dark:text-slate-200 tracking-tight">NowCast</h1>
        
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-64 sm:w-80 pl-10 pr-4 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#87ceeb] transition-all"
          />
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400 pointer-events-none" />
        </form>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        <span className="hidden md:inline text-xs font-medium text-slate-500 dark:text-slate-400 italic tracking-wide">
          "{t.slogan}"
        </span>

        <div className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1 sm:mx-2" />

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onSyncCalendar}
            disabled={calendarSyncing}
            title={t.syncCalendar}
            className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded text-xs font-semibold hover:bg-indigo-100 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Calendar className={`w-3.5 h-3.5 ${calendarSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden xl:inline">{calendarSyncing ? 'Sincronizando...' : 'Google Agenda'}</span>
          </button>

          <button
            onClick={onExportPdf}
            title="Exportar Relatório em PDF"
            className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <Download className="w-3 h-3 text-red-500" />
            <span>{t.exportPdf}</span>
          </button>

          <button
            onClick={onExportCsv}
            title="Exportar Tarefas e Dados em CSV"
            className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <Download className="w-3 h-3 text-emerald-500" />
            <span>{t.exportCsv}</span>
          </button>
        </div>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Theme Selector */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setMode('light')}
            title="Tema Claro"
            className={`p-1 rounded cursor-pointer ${mode === 'light' ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-2xs font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setMode('dark')}
            title="Tema Escuro"
            className={`p-1 rounded cursor-pointer ${mode === 'dark' ? 'bg-slate-700 text-[#87ceeb] shadow-2xs font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setMode('system')}
            title="Automático / Sistema"
            className={`p-1 rounded cursor-pointer ${mode === 'system' ? 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-2xs font-bold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
