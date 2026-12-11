import React, { useState } from 'react';
import { UserAccount, LanguageCode } from '../types';
import { languageNames } from '../i18n';
import { LayoutDashboard, CloudRain, ListTodo, Bot, ShieldAlert, CreditCard, LogOut, Globe, Check } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserAccount | null;
  onLogout: () => void;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout, lang, setLang }) => {
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, tooltip: 'Dashboard Principal' },
    { id: 'tasks', icon: ListTodo, tooltip: 'Tarefas Georreferenciadas' },
    { id: 'map', icon: CloudRain, tooltip: 'Mapa de Precipitação' },
    { id: 'chat', icon: Bot, tooltip: 'Inteligência IA NowEngine' },
    { id: 'alerts', icon: ShieldAlert, tooltip: 'Central de Alertas' },
    { id: 'plans', icon: CreditCard, tooltip: 'Planos & Assinaturas' }
  ];

  return (
    <aside className="w-16 shrink-0 flex flex-col items-center py-4 bg-[#4f4f4f] text-white border-r border-slate-700 select-none relative z-40">
      <div className="mb-8 relative group cursor-pointer" onClick={() => setActiveTab('dashboard')}>
        {/* Logo: Clock with Cloud/Sun */}
        <svg className="w-10 h-10 hover:scale-105 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" stroke="#87ceeb" />
          <path d="M12 6v6l4 2" stroke="white" strokeLinecap="round" />
          <path d="M12 1a3 3 0 0 1 3 3h-6a3 3 0 0 1 3-3z" fill="#87ceeb" />
        </svg>
        <span className="absolute left-14 top-2 scale-0 group-hover:scale-100 transition-all bg-slate-900 text-white text-[11px] font-semibold px-2 py-1 rounded shadow-lg whitespace-nowrap z-50">
          NowCast MVP
        </span>
      </div>

      <nav className="flex-1 space-y-4 w-full px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-center transition-colors relative group ${
                isActive ? 'bg-[#87ceeb] text-slate-900 shadow-md font-bold' : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="absolute left-14 top-2 scale-0 group-hover:scale-100 transition-all bg-slate-900 text-white text-[11px] font-semibold px-2 py-1 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none">
                {item.tooltip}
              </span>
            </div>
          );
        })}
      </nav>

      <div className="mt-auto pb-2 space-y-4 flex flex-col items-center relative">
        {/* Language selector trigger */}
        <div className="relative">
          <button
            onClick={() => setShowLangDropdown(!showLangDropdown)}
            className="flex flex-col items-center text-[10px] space-y-1 p-1 hover:bg-white/10 rounded cursor-pointer text-slate-300 transition-colors group"
          >
            <Globe className="w-4 h-4 text-[#87ceeb]" />
            <span className="px-1 border border-white/30 rounded font-mono uppercase">{lang}</span>
            <span className="absolute left-14 bottom-2 scale-0 group-hover:scale-100 transition-all bg-slate-900 text-white text-[11px] font-semibold px-2 py-1 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none">
              Trocar Idioma / Language
            </span>
          </button>

          {showLangDropdown && (
            <div className="absolute left-14 bottom-0 w-44 bg-slate-800 rounded-xl shadow-2xl border border-slate-600 p-1.5 text-xs z-50">
              <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 border-b border-slate-700">Idioma / Idioma</div>
              <div className="py-1 space-y-1 max-h-48 overflow-y-auto">
                {(Object.keys(languageNames) as LanguageCode[]).map((code) => (
                  <div
                    key={code}
                    onClick={() => { setLang(code); setShowLangDropdown(false); }}
                    className={`px-2 py-1.5 rounded-lg cursor-pointer flex items-center justify-between hover:bg-slate-700 ${lang === code ? 'bg-[#87ceeb]/20 text-[#87ceeb] font-bold' : 'text-slate-200'}`}
                  >
                    <span>{languageNames[code]}</span>
                    {lang === code && <Check className="w-3.5 h-3.5" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User avatar & logout tooltip */}
        <div className="relative group">
          <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-slate-800 font-bold text-xs cursor-pointer shadow border border-white/40">
            {user?.avatar || 'JD'}
          </div>
          <div className="absolute left-14 bottom-0 hidden group-hover:flex flex-col bg-slate-900 text-white p-3 rounded-xl shadow-2xl border border-slate-700 w-48 z-50 text-xs">
            <span className="font-bold truncate text-[#87ceeb]">{user?.name}</span>
            <span className="text-[10px] text-slate-400 truncate">{user?.email}</span>
            <span className="mt-1 text-[9px] uppercase tracking-wider text-amber-300 font-mono">Papel: {user?.role || 'user'}</span>
            <button
              onClick={onLogout}
              className="mt-3 pt-2 border-t border-slate-700 flex items-center gap-1.5 text-red-400 hover:text-red-300 font-semibold cursor-pointer w-full text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair do Sistema</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
