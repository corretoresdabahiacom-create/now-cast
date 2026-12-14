import React, { useState } from 'react';
import { UserAccount, LanguageCode } from '../types';
import { translations } from '../i18n';
import { loginWithCredentials, loginWithBiometrics, loginWithGoogle, DEMO_MODE } from '../lib/firebase';
import { Fingerprint, Lock, Mail, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

interface LoginModalProps {
  onLoginSuccess: (user: UserAccount) => void;
  lang: LanguageCode;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess, lang }) => {
  const t = translations[lang] || translations.pt;
  const [email, setEmail] = useState(DEMO_MODE ? 'usuario@nowcast.com' : '');
  const [password, setPassword] = useState(DEMO_MODE ? 'usuario123' : '');
  // O aceite precisa ser um ato da pessoa: a caixa começa desmarcada.
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bioScanning, setBioScanning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError('Você precisa aceitar os Termos e Condições de Uso para prosseguir.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const u = await loginWithCredentials(email, password);
      onLoginSuccess(u);
    } catch (err: any) {
      setError(err.message || 'Erro de autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometric = async () => {
    if (!termsAccepted) {
      setError('Aceite os Termos e Condições para autenticar.');
      return;
    }
    setError('');
    setBioScanning(true);
    try {
      const u = await loginWithBiometrics();
      onLoginSuccess(u);
    } catch (err: any) {
      setError(err?.message || 'Falha na leitura biométrica.');
    } finally {
      setBioScanning(false);
    }
  };

  const handleGoogle = async () => {
    if (!termsAccepted) {
      setError('Aceite os Termos e Condições para autenticar.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const u = await loginWithGoogle();
      onLoginSuccess(u);
    } catch (err: any) {
      setError(err?.message || 'Erro ao autenticar com o Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#4f4f4f] p-8 text-white shadow-2xl border border-slate-600 relative overflow-hidden">
        {/* Decorative subtle header glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#87ceeb] via-blue-400 to-indigo-500" />
        
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-4 rounded-full bg-slate-800 p-3 border border-[#87ceeb]/40 shadow-inner">
            {/* Logomarca: Clock with Cloud/Sun */}
            <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" stroke="#87ceeb" />
              <path d="M12 6v6l4 2" stroke="white" strokeLinecap="round" />
              <path d="M12 1a3 3 0 0 1 3 3h-6a3 3 0 0 1 3-3z" fill="#87ceeb" />
            </svg>
          </div>
          <h2 className="text-xl font-bold tracking-wide text-white">{t.loginTitle}</h2>
          <p className="text-xs text-slate-300 mt-1">Climate Intelligence & Georeferenced Tasks</p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-500/20 p-3 text-xs text-red-200 border border-red-500/30">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t.emailLabel}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-slate-800/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 border border-slate-600 focus:border-[#87ceeb] focus:outline-none focus:ring-1 focus:ring-[#87ceeb]"
                placeholder="seu@email.com"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-300">{t.passwordLabel}</label>
              <span className="text-[10px] text-[#87ceeb] hover:underline cursor-pointer">Esqueci minha senha</span>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-slate-800/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 border border-slate-600 focus:border-[#87ceeb] focus:outline-none focus:ring-1 focus:ring-[#87ceeb]"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                required
                aria-describedby="nowcast-data-notice"
                className="mt-0.5 w-4 h-4 rounded border-slate-500 text-[#87ceeb] focus:ring-0 cursor-pointer"
              />
              <span className="text-xs text-slate-200">
                {t.acceptTerms}{' '}
                (<a href="/termos.html" target="_blank" rel="noopener noreferrer" className="text-[#87ceeb] underline">Termos de Uso</a>
                {' e '}
                <a href="/privacidade.html" target="_blank" rel="noopener noreferrer" className="text-[#87ceeb] underline">Política de Privacidade</a>)
              </span>
            </label>
            <p id="nowcast-data-notice" className="text-[10px] leading-snug text-slate-300">
              Usamos seu nome e e-mail para criar a conta, e as tarefas e locais que você cadastrar para mostrar o clima de cada uma.
              Detalhes, prazos de guarda e seus direitos estão na <a href="/privacidade.html" target="_blank" rel="noopener noreferrer" className="underline">Política de Privacidade</a>.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || bioScanning}
            className="w-full rounded-lg bg-[#87ceeb] py-3 text-sm font-bold text-slate-900 shadow-md hover:bg-[#72bde0] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <span className="animate-spin text-lg">●</span> : <span>{t.loginBtn}</span>}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-600" /></div>
          <div className="relative flex justify-center text-[10px]"><span className="bg-[#4f4f4f] px-2 text-slate-300 uppercase font-mono">{DEMO_MODE ? 'MVP Demo & Acesso Rápido' : 'ou'}</span></div>
        </div>

        <div className={`grid gap-3 ${DEMO_MODE ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {DEMO_MODE && (
          <button
            type="button"
            onClick={handleBiometric}
            disabled={loading || bioScanning}
            className="rounded-lg bg-slate-800 py-2.5 px-3 text-xs font-semibold text-slate-200 border border-slate-600 hover:bg-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Fingerprint className={`w-4 h-4 text-[#87ceeb] ${bioScanning ? 'animate-ping' : ''}`} />
            <span>{bioScanning ? 'Lendo Digital...' : 'FaceID / Digital'}</span>
          </button>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading || bioScanning}
            className="rounded-lg bg-slate-800 py-2.5 px-3 text-xs font-semibold text-slate-200 border border-slate-600 hover:bg-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Google Login</span>
          </button>
        </div>

        {DEMO_MODE && (
        <div className="mt-6 pt-4 border-t border-slate-700 text-center">
          <p className="text-[11px] text-slate-300">
            Contas de demonstração (dados só neste navegador):<br />
            <span className="font-mono text-[#87ceeb]">usuario@nowcast.com</span> / <span className="font-mono text-white">usuario123</span><br />
            <span className="font-mono text-amber-300">admin@nowcast.com</span> / <span className="font-mono text-white">admin2130</span>
          </p>
        </div>
        )}
      </div>
    </div>
  );
};
