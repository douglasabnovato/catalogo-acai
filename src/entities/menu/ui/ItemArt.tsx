/*
 * ItemArt.tsx · ilustração de cada item do cardápio (#77), desenhada para este projeto: sem foto de terceiros
 * e sem pedido de rede. O tamanho é fixo, então a tela não pula. É enfeite: o nome já está em texto ao lado.
 */
import type { ReactNode } from 'react';
import type { MenuItem } from '../model/menu.data';

const CRUST = '#e09a3e';
const CRUST_DARK = '#b86f1e';
const BREAD = '#f6dfb4';
const LEAF = '#5fbf5a';

/* Copo de açaí com cobertura; a escala segue o volume, do 300 ao 700 ml */
const Acai = ({ scale = 1 }: { scale?: number }) => (
  <g transform={`translate(48 88) scale(${scale}) translate(-48 -88)`}>
    <path d="M24 34h48l-6 50a5 5 0 0 1-5 4H35a5 5 0 0 1-5-4z" fill="#5b2182" />
    <path d="M27 58h42l-1.500 12h-39z" fill="#e9d5ff" />
    <path d="M22 34c0-15 11-22 26-22s26 7 26 22z" fill="#7a35a8" />
    <path d="M20 32h56v6H20z" fill="#f4f4f5" />
    <circle cx="38" cy="24" r="7" fill="#fde68a" /><circle cx="38" cy="24" r="2" fill="#d6a72c" />
    <circle cx="51" cy="19" r="7" fill="#fde68a" /><circle cx="51" cy="19" r="2" fill="#d6a72c" />
    <path d="M58 20c6-3 11 1 10 6-1 4-6 6-9 5-3-2-4-8-1-11z" fill="#ef4444" />
  </g>
);

const Esfirra = () => (
  <>
    <path d="M48 14 86 78a6 6 0 0 1-5 8H15a6 6 0 0 1-5-8z" fill={CRUST} />
    <path d="M48 58V22M48 58 18 80M48 58l30 22" fill="none" stroke={CRUST_DARK} strokeWidth="4" strokeLinecap="round" />
  </>
);

const Coxinha = () => (
  <>
    <path d="M48 10c5 16 28 28 28 50 0 16-12 26-28 26S20 76 20 60c0-22 23-34 28-50z" fill={CRUST} />
    <path d="M34 54h.1M44 42h.1M58 52h.1M48 64h.1M36 70h.1M62 68h.1" stroke={CRUST_DARK} strokeWidth="5" strokeLinecap="round" />
  </>
);

const Pastel = () => (
  <>
    <path d="M10 62a38 38 0 0 1 76 0c0 6-4 10-10 10H20c-6 0-10-4-10-10z" fill={CRUST} />
    <path d="M18 72v-7M30 72v-7M42 72v-7M54 72v-7M66 72v-7M78 72v-7" stroke={CRUST_DARK} strokeWidth="4" strokeLinecap="round" />
    <path d="M32 46c8-8 20-10 30-4" fill="none" stroke="#f5c67c" strokeWidth="5" strokeLinecap="round" />
  </>
);

const Enrolado = () => (
  <g transform="rotate(-20 48 50)">
    <rect x="10" y="34" width="76" height="32" rx="16" fill={CRUST} />
    <path d="M28 35l10 30M44 35l10 30M60 35l10 30" stroke={CRUST_DARK} strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="16" cy="50" rx="6" ry="11" fill="#fb9a8f" /><ellipse cx="16" cy="50" rx="2.500" ry="6" fill="#fde047" />
  </g>
);

const Natural = () => (
  <>
    <path d="M10 70 48 16l38 54z" fill={BREAD} />
    <path d="M8 68h80v7H8z" fill={LEAF} />
    <path d="M8 75h80v5H8z" fill="#fff7ed" />
    <path d="M12 80h72v6H12z" fill={BREAD} />
    <path d="M10 70 48 16l38 54" fill="none" stroke="#c98d3f" strokeWidth="4" strokeLinejoin="round" />
  </>
);

const Sirio = () => (
  <>
    <path d="M24 30c4-8 12-6 14-1 3-8 14-8 17-1 4-6 14-5 17 3l-4 14H28z" fill={LEAF} />
    <circle cx="42" cy="34" r="6" fill="#ef4444" /><circle cx="58" cy="35" r="6" fill="#fff7ed" />
    <path d="M10 40h76c0 28-16 46-38 46S10 68 10 40z" fill={BREAD} />
    <path d="M26 54h.1M44 62h.1M62 54h.1M52 74h.1M36 74h.1" stroke="#c98d3f" strokeWidth="6" strokeLinecap="round" />
  </>
);

const Bebida = ({ color }: { color: string }) => (
  <>
    <path d="M56 8 50 30" stroke="#f87171" strokeWidth="5" strokeLinecap="round" />
    <path d="M24 24h48l-5 60a5 5 0 0 1-5 4H34a5 5 0 0 1-5-4z" fill="#e4e4e7" />
    <path d="M27 36h42l-4 46H31z" fill={color} />
    <circle cx="72" cy="24" r="11" fill={color} /><circle cx="72" cy="24" r="6" fill="#ffffff" opacity="0.5" />
  </>
);

const Garrafa = ({ x = 48, scale = 1 }: { x?: number; scale?: number }) => (
  <g transform={`translate(${x} 88) scale(${scale}) translate(-48 -88)`}>
    <path d="M41 8h14v10H41z" fill="#facc15" />
    <path d="M42 18h12v10l10 12v44a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V40l10-12z" fill="#a8481c" />
    <path d="M32 50h32v20H32z" fill="#fef3c7" /><circle cx="48" cy="60" r="6" fill="#dc2626" />
  </g>
);

/* Combo: o lanche na frente e o guaraná atrás */
const Combo = ({ children, big }: { children: ReactNode; big: boolean }) => (
  <>
    <Garrafa x={70} scale={big ? 0.95 : 0.75} />
    <g transform="translate(2 30) scale(0.62)">{children}</g>
  </>
);

const Pote = () => (
  <>
    <path d="M18 34h60l-5 50a5 5 0 0 1-5 4H28a5 5 0 0 1-5-4z" fill="#5b2182" />
    <path d="M14 24h68v12H14z" fill="#e9d5ff" />
    <path d="M22 52h52l-2 20H24z" fill="#fef3c7" /><circle cx="48" cy="62" r="6" fill="#7a35a8" />
  </>
);

const Barra = () => (
  <>
    <path d="M12 40 60 22l26 12v34L38 86 12 72z" fill="#5b2182" />
    <path d="M12 40 60 22l26 12-48 18z" fill="#9a5bc7" />
    <path d="M38 52v34" stroke="#3b0f5c" strokeWidth="3" />
  </>
);

const Granola = () => (
  <>
    <path d="M24 18h48l6 64a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#d9a55b" />
    <path d="M22 12h52v12H22z" fill="#8a5a22" />
    <circle cx="48" cy="58" r="18" fill="#fef3c7" />
    <path d="M40 54h.1M50 50h.1M56 60h.1M46 64h.1" stroke="#8a5a22" strokeWidth="7" strokeLinecap="round" />
  </>
);

/* Um desenho por item; quem não estiver aqui usa o da categoria */
const BY_ID: Record<string, ReactNode> = {
  'acai-300': <Acai scale={0.84} />, 'acai-400': <Acai scale={0.92} />, 'acai-500': <Acai />,
  'salgado-1': <Esfirra />, 'salgado-2': <Esfirra />, 'salgado-4': <Pastel />, 'salgado-5': <Enrolado />, 'salgado-6': <Enrolado />, 'salgado-7': <Pastel />,
  'sand-5': <Sirio />, 'sand-6': <Sirio />,
  'suco-1': <Bebida color="#f43f5e" />, 'suco-2': <Bebida color="#a21caf" />, 'suco-4': <Bebida color="#84cc16" />, 'suco-5': <Bebida color="#fde047" />,
  'combo-1': <Combo big={false}><Coxinha /></Combo>, 'combo-2': <Combo big><Coxinha /></Combo>,
  'combo-3': <Combo big={false}><Natural /></Combo>, 'combo-4': <Combo big><Natural /></Combo>,
  'take-2': <Barra />, 'take-3': <Garrafa scale={0.8} />, 'take-4': <Garrafa />, 'take-5': <Granola />,
};
const BY_CATEGORY: Record<MenuItem['category'], ReactNode> = {
  acai: <Acai scale={1.08} />, salgados: <Coxinha />, sanduiches: <Natural />, bebidas: <Bebida color="#fb923c" />, combos: <Combo big><Coxinha /></Combo>, takeaway: <Pote />,
};

export const ItemArt = ({ item }: { item: MenuItem }) => (
  <svg viewBox="0 0 96 96" width="88" height="88" aria-hidden="true" focusable="false" data-testid="ilustracao" className="shrink-0 rounded-2xl bg-zinc-800 p-2">
    {BY_ID[item.id] ?? BY_CATEGORY[item.category]}
  </svg>
);
/* fim de ItemArt.tsx */
