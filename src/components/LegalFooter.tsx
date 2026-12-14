import React from 'react';
import { COMPANY, LEGAL_LINKS } from '../legal';

/** Rodapé com identificação da empresa e links legais. */
export const LegalFooter: React.FC = () => (
  <footer className="w-full border-t border-slate-200 dark:border-slate-700 px-4 py-4 text-center text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
    <p>
      © {new Date().getFullYear()} {COMPANY.legalName} · CNPJ {COMPANY.cnpj} · {COMPANY.address}
    </p>
    <p>
      <a href={`mailto:${COMPANY.email}`} className="underline">{COMPANY.email}</a>
      {' · '}
      <a href={LEGAL_LINKS.terms} className="underline">Termos de Uso</a>
      {' · '}
      <a href={LEGAL_LINKS.privacy} className="underline">Política de Privacidade</a>
    </p>
    <p className="mt-1">
      Previsões e alertas são estimativas e não substituem os avisos oficiais da Defesa Civil e do INMET.
    </p>
  </footer>
);
