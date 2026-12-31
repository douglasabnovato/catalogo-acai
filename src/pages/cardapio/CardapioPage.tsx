/*
 * CardapioPage.tsx · cardápio da Garagem Lanches: categorias, montagem de açaí, carrinho editável
 * e checkout que envia o pedido pelo WhatsApp (canal principal) e o registra no Supabase quando configurado.
 */
import { useEffect, useReducer, useRef, useState, type FormEvent } from 'react';
import { ShoppingBag, Utensils, Sparkles, PhoneCall, Check, ChevronRight, Flame, Coffee, Sandwich, Star, Home, PartyPopper, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { menuData, type MenuItem } from '../../entities/menu/model/menu.data';
import { searchMenu } from '../../entities/menu/model/search';
import { ItemArt } from '../../entities/menu/ui/ItemArt';
import { cartReducer, cartTotal, cartCount, loadCart, saveCart } from '../../entities/cart/model/cart';
import { AcaiBuilderModal } from '../../features/order/ui/AcaiBuilderModal';
import { buildWhatsAppMessage, validateCheckout, whatsAppUrl, phoneDigits, PAYMENT_LABELS, NOTES_MAX, type CheckoutErrors, type CheckoutForm, type PaymentMethod } from '../../features/order/model/order';
import { supabase } from '../../shared/api/supabase';
import { Dialog } from '../../shared/ui/Dialog';
import { formatBRL, toCents } from '../../shared/lib/money';
import { trackEvent } from '../../shared/lib/metrics';

const CATEGORIES = [
  { id: 'all', label: 'Todos', icon: Flame },
  { id: 'acai', label: 'Açaís', icon: Sparkles },
  { id: 'salgados', label: 'Salgados', icon: Utensils },
  { id: 'sanduiches', label: 'Sanduíches', icon: Sandwich },
  { id: 'combos', label: 'Combos', icon: Star },
  { id: 'bebidas', label: 'Sucos e Vitaminas', icon: Coffee },
  { id: 'takeaway', label: 'Para Casa', icon: Home },
];

/* O status da busca espera a pessoa parar de digitar, para o leitor de tela não falar um número a cada tecla (R19 do #62) */
export const SEARCH_STATUS_DELAY_MS = 500;

/* Texto do status da busca: vazio sem termo; com a categoria quando ela não é "Todos", também sem resultado */
function searchStatus(term: string, category: string) {
  if (term.trim() === '') return '';
  const found = searchMenu(menuData, category, term).length;
  const label = CATEGORIES.find((item) => item.id === category)?.label;
  const where = category === 'all' || !label ? '' : ` em ${label}`;
  if (found === 0) return `Nenhum produto encontrado${where}.`;
  return `${found} ${found === 1 ? 'produto encontrado' : 'produtos encontrados'}${where}.`;
}

const EMPTY_FORM: CheckoutForm = { name: '', phone: '', deliveryType: 'delivery', address: '', payment: 'pix', changeFor: '', notes: '' };
const PAYMENTS = Object.keys(PAYMENT_LABELS) as PaymentMethod[];

/* Grava o pedido no Supabase sem bloquear o cliente; falha fica só no console. */
async function saveOrder(form: CheckoutForm, lines: ReturnType<typeof cartReducer>) {
  if (!supabase) return;
  const { error } = await supabase.from('orders').insert([{
    customer_name: form.name.trim(),
    customer_phone: phoneDigits(form.phone),
    delivery_type: form.deliveryType,
    address: form.deliveryType === 'delivery' ? form.address.trim() : 'Retirada no balcão',
    items: lines.map(({ name, details, quantity, unitCents }) => ({ name, details, quantity, unit_cents: unitCents })),
    total_amount: cartTotal(lines) / 100,
  }]);
  if (error) console.error('Pedido não registrado no Supabase:', error.message);
}

/* Página única do cardápio. */
export const CardapioPage = () => {
  const [selectedAcai, setSelectedAcai] = useState<MenuItem | null>(null);
  const [cart, dispatch] = useReducer(cartReducer, undefined, () => loadCart());
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const [searchAnnouncement, setSearchAnnouncement] = useState('');
  const statusTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(statusTimer.current), []);

  /* Ao digitar, o status muda só depois da pausa; ao trocar de categoria ou limpar, na hora. A lista muda sempre na hora */
  const announceSearch = (term: string, category: string, wait: boolean) => {
    window.clearTimeout(statusTimer.current);
    const text = searchStatus(term, category);
    if (wait && text) statusTimer.current = window.setTimeout(() => setSearchAnnouncement(text), SEARCH_STATUS_DELAY_MS);
    else setSearchAnnouncement(text);
  };
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [announcement, setAnnouncement] = useState('');

  /* Mantém o pedido ao recarregar ou voltar do WhatsApp sem ter enviado. */
  useEffect(() => saveCart(cart), [cart]);

  const filteredItems = searchMenu(menuData, activeCategory, searchTerm);
  /* Um bloco com título por categoria, na ordem dos botões do topo (#77) */
  const groups = CATEGORIES
    .map((category) => ({ ...category, items: filteredItems.filter((item) => item.category === category.id) }))
    .filter((group) => group.items.length > 0);
  const searching = searchTerm.trim() !== '';
  const activeLabel = CATEGORIES.find((category) => category.id === activeCategory)?.label ?? 'Todos';

  /* Limpa a busca e devolve o foco ao campo, para digitar de novo */
  const clearSearch = () => {
    setSearchTerm('');
    announceSearch('', activeCategory, false);
    searchInput.current?.focus();
  };
  const totalCents = cartTotal(cart);
  const count = cartCount(cart);
  /* Com um diálogo aberto, o fundo fica inerte: sem foco por Tab e fora da árvore de acessibilidade. */
  const dialogOpen = Boolean(selectedAcai) || isCheckoutOpen || Boolean(sentUrl);

  /* Adiciona ao carrinho e anuncia para leitores de tela. */
  const addToCart = (item: { name: string; unitCents: number; details: string }) => {
    dispatch({ type: 'add', item });
    setAnnouncement(`${item.name} adicionado ao pedido.`);
  };

  /* Açaí abre o montador; os demais entram direto. */
  const handleQuickAdd = (item: MenuItem) => {
    if (item.category === 'acai') setSelectedAcai(item);
    else addToCart({ name: item.name, unitCents: toCents(item.price), details: item.description ?? '' });
  };

  /* Atualiza um campo do checkout e limpa o erro dele. */
  const updateField = <K extends keyof CheckoutForm>(field: K, value: CheckoutForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  /* Valida, abre o WhatsApp no mesmo gesto do clique (evita bloqueio de pop-up) e registra o pedido. */
  const submitOrder = (event: FormEvent) => {
    event.preventDefault();
    if (cart.length === 0) return;
    const found = validateCheckout(form, totalCents);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(`checkout-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    const url = whatsAppUrl(buildWhatsAppMessage(form, cart));
    window.open(url, '_blank', 'noopener');
    trackEvent('pedido-enviado');
    void saveOrder(form, cart).catch((error) => console.error('Falha ao registrar pedido:', error));
    dispatch({ type: 'clear' });
    setIsCheckoutOpen(false);
    setSentUrl(url);
  };

  /* Fecha a confirmação e prepara um novo pedido. */
  const startNewOrder = () => {
    setSentUrl(null);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const inputClass = (hasError: boolean) =>
    `w-full bg-zinc-800 border rounded-2xl px-4 py-3 text-sm text-white placeholder:text-zinc-400 ${hasError ? 'border-red-400' : 'border-zinc-600'}`;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-32 selection:bg-amber-400 selection:text-zinc-950">
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>

      <header inert={dialogOpen} className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-zinc-950 font-black text-xl" aria-hidden="true">
              G
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wider text-white">GARAGEM <span className="text-amber-400">LANCHES</span></h1>
              <p className="text-[11px] text-zinc-400 font-medium">Cardápio digital · demonstração</p>
            </div>
          </div>
          <a
            href={whatsAppUrl('Olá! Gostaria de tirar dúvidas sobre o cardápio.')}
            target="_blank"
            rel="noreferrer"
            className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 p-2.5 rounded-2xl text-emerald-400 transition-all flex items-center gap-2 text-xs font-bold"
          >
            <PhoneCall size={16} aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Falar com a loja no WhatsApp</span>
          </a>
        </div>
      </header>

      <nav inert={dialogOpen} aria-label="Categorias do cardápio" className="sticky top-[73px] z-30 bg-[#09090b]/95 backdrop-blur border-b border-zinc-800/60 py-3 px-4">
        <div className="max-w-4xl mx-auto flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.id;
            return (
              <button
                type="button"
                key={category.id}
                aria-pressed={isActive}
                onClick={() => { setActiveCategory(category.id); announceSearch(searchTerm, category.id, false); }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${isActive
                  ? 'bg-amber-400 border-amber-400 text-zinc-950'
                  : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800'
                  }`}
              >
                <Icon size={14} aria-hidden="true" />
                {category.label}
              </button>
            );
          })}
        </div>
      </nav>

      <main inert={dialogOpen} className="max-w-4xl mx-auto px-4 pt-6">
        <p className="mb-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
          <strong>Site de demonstração.</strong> Os preços são de exemplo, e o pedido não é preparado nem entregue.
        </p>
        {/* Busca por nome (#17): rótulo visível, ignora maiúsculas e acentos, respeita a categoria ativa */}
        <div role="search" className="mb-4">
          <label htmlFor="busca-cardapio" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Buscar no cardápio</label>
          <div className="relative">
            <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              id="busca-cardapio"
              ref={searchInput}
              type="search"
              autoComplete="off"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); announceSearch(e.target.value, activeCategory, true); }}
              aria-describedby="busca-resultado"
              placeholder="Ex.: açaí, coxinha, maracujá"
              className={`${inputClass(false)} min-h-11 pl-11`}
            />
          </div>
          {/* Quantos produtos aparecem, anunciado ao digitar (WCAG 4.1.3) */}
          <p id="busca-resultado" role="status" className="text-[11px] text-zinc-400 mt-1 min-h-4">
            {searchAnnouncement}
          </p>
        </div>
        {searching && filteredItems.length === 0 && (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-5 text-center space-y-3">
            <p className="text-sm font-bold text-white">Nenhum produto encontrado</p>
            <p className="text-xs text-zinc-400 break-words">
              Nada com “{searchTerm.trim()}”{activeCategory === 'all' ? '' : ` em ${activeLabel}`}.
            </p>
            <button type="button" onClick={clearSearch} className="min-h-11 bg-amber-400 hover:bg-amber-500 text-zinc-950 px-5 py-3 rounded-2xl text-xs font-black transition-all">
              Limpar a busca
            </button>
          </div>
        )}
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`categoria-${group.id}`} className="mb-8">
            <h2 id={`categoria-${group.id}`} className="text-xl font-black text-white mb-3">{group.label}</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {group.items.map((item) => (
                <li key={item.id} className="bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 rounded-3xl p-3 sm:p-4 transition-all flex gap-3 sm:gap-4">
                  <ItemArt item={item} />
                  <div className="min-w-0 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-white leading-snug">{item.name}</h3>
                    {item.description && <p className="text-sm text-zinc-300 mt-1 leading-relaxed">{item.description}</p>}
                    <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-base font-black text-amber-400 whitespace-nowrap">
                        {formatBRL(toCents(item.price))}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        aria-label={`${item.category === 'acai' ? 'Montar copo' : 'Adicionar'}: ${item.name}`}
                        className={`min-h-11 px-3 sm:px-4 py-2 rounded-2xl text-sm font-bold transition-all flex items-center gap-1.5 ${item.category === 'acai'
                          ? 'bg-purple-950/80 border border-purple-400/60 text-purple-100 hover:bg-purple-900'
                          : 'bg-emerald-400 hover:bg-emerald-300 text-zinc-950'
                          }`}
                      >
                        {item.category === 'acai' ? <Sparkles size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                        {item.category === 'acai' ? 'Montar copo' : 'Adicionar'}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>

      {selectedAcai && <AcaiBuilderModal item={selectedAcai} onClose={() => setSelectedAcai(null)} onAddToCart={addToCart} />}

      {count > 0 && !isCheckoutOpen && (
        <div inert={dialogOpen} className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800 p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-zinc-950 flex items-center justify-center" aria-hidden="true">
                <ShoppingBag size={20} />
              </div>
              <div>
                <span className="text-xs text-zinc-400 block font-medium">{count} {count === 1 ? 'item' : 'itens'} no pedido</span>
                <span className="text-lg font-black text-white font-mono">{formatBRL(totalCents)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="bg-amber-400 hover:bg-amber-500 text-zinc-950 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2"
            >
              Ver pedido <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {isCheckoutOpen && (
        <Dialog titleId="checkout-title" onClose={() => setIsCheckoutOpen(false)} className="max-w-md overflow-y-auto">
          <h2 id="checkout-title" className="text-lg font-black text-white mb-4">Seu pedido</h2>

          <section aria-labelledby="itens-title" className="bg-zinc-950/50 p-4 rounded-2xl border border-zinc-800 space-y-3 mb-4">
            <h3 id="itens-title" className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Itens</h3>
            {cart.length === 0 && <p className="text-xs text-zinc-400">Seu pedido está vazio.</p>}
            <ul className="space-y-3 text-xs">
              {cart.map((line) => (
                <li key={line.key} className="flex flex-wrap items-start justify-between gap-3">
                  {/* Base de 10rem: sem espaço para o texto, os botões descem uma linha em vez de cobrir os acompanhamentos */}
                  <div className="min-w-0 grow basis-40 break-words">
                    <p className="text-zinc-100 font-bold">{line.name}</p>
                    {line.details && <p className="text-zinc-400">{line.details}</p>}
                    <p className="font-mono text-amber-400">{formatBRL(line.unitCents * line.quantity)}</p>
                  </div>
                  {/* Alvos de 44×44 px (WCAG 2.5.5), para tocar com uma mão no celular */}
                  <div className="flex items-center gap-1 shrink-0 ml-auto">
                    <button type="button" onClick={() => dispatch({ type: 'decrement', key: line.key })} aria-label={`Diminuir ${line.name}`} className="w-11 h-11 flex items-center justify-center rounded-xl bg-zinc-800 text-zinc-200">
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    {/* aria-label num span sem papel é proibido (axe aria-prohibited-attr): o texto vai para leitores de tela à parte */}
                    <span className="w-6 text-center font-mono" aria-hidden="true">{line.quantity}</span>
                    <span className="sr-only">Quantidade: {line.quantity}</span>
                    <button type="button" onClick={() => dispatch({ type: 'increment', key: line.key })} aria-label={`Aumentar ${line.name}`} className="w-11 h-11 flex items-center justify-center rounded-xl bg-zinc-800 text-zinc-200">
                      <Plus size={16} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => dispatch({ type: 'remove', key: line.key })} aria-label={`Remover ${line.name}`} className="w-11 h-11 flex items-center justify-center rounded-xl bg-zinc-800 text-red-300">
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-zinc-800 flex justify-between font-black text-sm">
              <span>Total</span>
              <span className="text-amber-400 font-mono">{formatBRL(totalCents)}</span>
            </div>
          </section>

          <form onSubmit={submitOrder} noValidate className="space-y-4">
            <div>
              <label htmlFor="checkout-name" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Seu nome *</label>
              <input id="checkout-name" type="text" autoComplete="name" value={form.name} onChange={(e) => updateField('name', e.target.value)}
                aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                placeholder="Ex.: João da Silva" className={inputClass(Boolean(errors.name))} />
              {errors.name && <p id="checkout-name-error" className="text-xs text-red-300 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">WhatsApp / telefone *</label>
              <input id="checkout-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)}
                aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                placeholder="(32) 99999-9999" className={inputClass(Boolean(errors.phone))} />
              {errors.phone && <p id="checkout-phone-error" className="text-xs text-red-300 mt-1">{errors.phone}</p>}
            </div>

            <fieldset>
              <legend className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Tipo de atendimento</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['delivery', 'retirada'] as const).map((type) => (
                  <button key={type} type="button" aria-pressed={form.deliveryType === type} onClick={() => updateField('deliveryType', type)}
                    className={`py-2.5 rounded-2xl text-xs font-bold border transition-all ${form.deliveryType === type ? 'bg-amber-400 border-amber-400 text-zinc-950' : 'bg-zinc-800 border-zinc-600 text-zinc-200'}`}>
                    {type === 'delivery' ? 'Entrega em casa' : 'Retirada no balcão'}
                  </button>
                ))}
              </div>
            </fieldset>

            {form.deliveryType === 'delivery' && (
              <div>
                <label htmlFor="checkout-address" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Endereço e referência *</label>
                <textarea id="checkout-address" autoComplete="street-address" rows={3} value={form.address} onChange={(e) => updateField('address', e.target.value)}
                  aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                  placeholder="Rua, número, bairro e ponto de referência" className={`${inputClass(Boolean(errors.address))} resize-none`} />
                {errors.address && <p id="checkout-address-error" className="text-xs text-red-300 mt-1">{errors.address}</p>}
              </div>
            )}

            <fieldset>
              <legend className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Forma de pagamento</legend>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENTS.map((method) => (
                  <button key={method} type="button" aria-pressed={form.payment === method} onClick={() => { updateField('payment', method); setErrors((current) => ({ ...current, changeFor: undefined })); }}
                    className={`py-2.5 px-1 rounded-2xl text-xs font-bold border transition-all ${form.payment === method ? 'bg-amber-400 border-amber-400 text-zinc-950' : 'bg-zinc-800 border-zinc-600 text-zinc-200'}`}>
                    {PAYMENT_LABELS[method]}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">É só para mostrar o fluxo: nada é cobrado.</p>
            </fieldset>

            {form.payment === 'dinheiro' && (
              <div>
                <label htmlFor="checkout-changeFor" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Troco para (opcional)</label>
                <input id="checkout-changeFor" type="text" inputMode="decimal" value={form.changeFor} onChange={(e) => updateField('changeFor', e.target.value)}
                  aria-invalid={Boolean(errors.changeFor)} aria-describedby={errors.changeFor ? 'checkout-changeFor-error' : undefined}
                  placeholder="Ex.: 50,00 (deixe vazio se não precisa)" className={inputClass(Boolean(errors.changeFor))} />
                {errors.changeFor && <p id="checkout-changeFor-error" className="text-xs text-red-300 mt-1">{errors.changeFor}</p>}
              </div>
            )}

            <div>
              <label htmlFor="checkout-notes" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">Observações (opcional)</label>
              <textarea id="checkout-notes" rows={2} maxLength={NOTES_MAX} value={form.notes} onChange={(e) => updateField('notes', e.target.value)}
                aria-invalid={Boolean(errors.notes)} aria-describedby={errors.notes ? 'checkout-notes-error' : 'checkout-notes-hint'}
                placeholder="Ex.: sem leite condensado, tocar o interfone" className={`${inputClass(Boolean(errors.notes))} resize-none`} />
              {errors.notes
                ? <p id="checkout-notes-error" className="text-xs text-red-300 mt-1">{errors.notes}</p>
                : <p id="checkout-notes-hint" className="text-[11px] text-zinc-400 mt-1">Até {NOTES_MAX} caracteres. Não escreva senhas nem dados de cartão.</p>}
            </div>

            <div id="aviso-demonstracao" className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-100 space-y-1">
              <p><strong>Isto é uma demonstração.</strong> O pedido não é preparado nem entregue.</p>
              <p>Use dados fictícios{supabase ? '.' : ': eles só vão na mensagem do WhatsApp, e o site não os guarda.'}</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setIsCheckoutOpen(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-3 rounded-2xl text-xs font-bold transition-all">
                Continuar comprando
              </button>
              <button type="submit" disabled={cart.length === 0} aria-describedby="aviso-demonstracao" className="flex-1 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-zinc-950 py-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5">
                <Check size={16} aria-hidden="true" className="shrink-0 hidden sm:block" /> Enviar no WhatsApp
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {sentUrl && (
        <Dialog titleId="success-title" onClose={startNewOrder} className="max-w-sm text-center space-y-4 border-amber-400/30">
          <div className="w-16 h-16 bg-amber-400/10 border border-amber-400/30 rounded-full flex items-center justify-center mx-auto text-amber-400" aria-hidden="true">
            <PartyPopper size={32} />
          </div>
          <div>
            <h2 id="success-title" className="text-lg font-black text-white">Pedido pronto para envio!</h2>
            <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
              Abrimos o WhatsApp de teste com o seu pedido. Toque em <strong>enviar</strong> na conversa para ver o fluxo até o fim. É uma demonstração: nada será preparado nem entregue.
            </p>
          </div>
          <a href={sentUrl} target="_blank" rel="noreferrer" className="block text-xs font-bold text-emerald-300 underline">
            O WhatsApp não abriu? Toque aqui.
          </a>
          <button type="button" onClick={startNewOrder} className="w-full bg-amber-400 hover:bg-amber-500 text-zinc-950 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all">
            Fazer novo pedido
          </button>
        </Dialog>
      )}
    </div>
  );
};
/* fim de CardapioPage.tsx */
