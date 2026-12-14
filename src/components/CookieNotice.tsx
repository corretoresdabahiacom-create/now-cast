import React, { useState } from 'react';
import { LEGAL_LINKS } from '../legal';

const STORAGE_KEY = 'nowcast_cookie_notice';

/**
 * Aviso de cookies.
 * Hoje o app só usa armazenamento estritamente necessário (sessão, idioma, tema),
 * então o aviso é informativo. Se um dia for ligado analytics ou pixel, ele só pode
 * ser carregado quando hasAnalyticsConsent() devolver true.
 */
export function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'all';
  } catch {
    return false;
  }
}

export const CookieNotice: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    try {
      return !localStorage.getItem(STORAGE_KEY);
    } catch {
      return true;
    }
  });

  if (!visible) return null;

  const close = (value: 'essential' | 'all') => {
    try { localStorage.setItem(STORAGE_KEY, value); } catch {}
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
    >
      <p>
        Usamos apenas armazenamento essencial para manter você conectado e lembrar idioma e tema.
        Não usamos cookies de publicidade nem rastreadores.{' '}
        <a href={LEGAL_LINKS.privacy + '#cookies'} className="underline">Saiba mais</a>.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => close('essential')}
          className="rounded-lg bg-[#87ceeb] px-4 py-2 font-semibold text-slate-900 hover:bg-[#72bde0]"
        >
          Entendi
        </button>
      </div>
    </div>
  );
};
