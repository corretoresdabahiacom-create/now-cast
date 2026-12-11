import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeMode } from '../types';

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'system',
  setMode: () => {},
  isDark: false
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('nowcast_theme') as ThemeMode) || 'system';
  });

  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('nowcast_theme', mode);
    let checkDark = false;
    if (mode === 'dark') {
      checkDark = true;
    } else if (mode === 'system') {
      checkDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDark(checkDark);

    if (checkDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, setMode: setModeState, isDark }}>
      <div className={isDark ? 'dark bg-[#0f172a] text-slate-100' : 'bg-[#f8fafc] text-[#1e293b]'}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
