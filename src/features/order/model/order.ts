/*
 * order.ts · regras do pedido: preço do açaí montado, validação do checkout e mensagem do WhatsApp.
 */
import { STORE } from '../../../shared/config/store';
import { formatBRL } from '../../../shared/lib/money';
import { type CartLine, cartTotal } from '../../../entities/cart/model/cart';

export type DeliveryType = 'delivery' | 'retirada';
export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro';

export interface CheckoutForm {
  name: string;
  phone: string;
  deliveryType: DeliveryType;
  address: string;
  /* Como o cliente pretende pagar; o pagamento acontece fora do site. */
  payment?: PaymentMethod;
  /* "Troco para" em reais, só no dinheiro; vazio = sem troco. */
  changeFor?: string;
  /* Observação livre (ex.: sem cebola, interfone quebrado). */
  notes?: string;
}

export type CheckoutErrors = Partial<Record<'name' | 'phone' | 'address' | 'changeFor' | 'notes', string>>;

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: 'Pix',
  cartao: 'Cartão na entrega/retirada',
  dinheiro: 'Dinheiro',
};

export const NOTES_MAX = 200;

/* Converte "50", "50,00" ou "R$ 50,5" em centavos; devolve null se não for um valor. */
export function parseBRLToCents(value: string): number | null {
  const clean = value.replace(/R\$|\s/g, '').replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/* Preço do copo: base + adicionais acima dos inclusos + whey. */
export function acaiPriceCents(baseCents: number, toppingsCount: number, hasWhey: boolean): number {
  const extras = Math.max(0, toppingsCount - STORE.freeToppings);
  return baseCents + extras * STORE.extraToppingCents + (hasWhey ? STORE.wheyCents : 0);
}

/* Adicionais cobrados, com o valor somado: "1 adicional (R$ 2,00)", "2 adicionais (R$ 4,00)"; vazio se não houver. */
export function extrasText(extras: number): string {
  if (extras <= 0) return '';
  return `${extras} ${extras === 1 ? 'adicional' : 'adicionais'} (${formatBRL(extras * STORE.extraToppingCents)})`;
}

/* Mantém só os dígitos do telefone, sem o 55 do Brasil. Sem o "+", o 55 só sai quando sobra um celular ou fixo
   com DDD: em (55) 99999-0000 ele é o DDD, e um dígito a mais continua sendo erro. */
export function phoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const withCountry = /^\D*\+\s*55/.test(phone) || /^55\d{2}(9\d{8}|[2-5]\d{7})$/.test(digits);
  return withCountry ? digits.slice(2) : digits;
}

/* Telefone com DDD para leitura: (32) 99999-0000 ou (32) 3333-0000; fora de 10 ou 11 dígitos, devolve como veio. */
export function formatPhone(phone: string): string {
  const parts = /^(\d{2})(\d{4,5})(\d{4})$/.exec(phoneDigits(phone));
  return parts ? `(${parts[1]}) ${parts[2]}-${parts[3]}` : phone.trim();
}

/* Valida o formulário; telefone com DDD (10 ou 11 dígitos); troco nunca menor que o total. */
export function validateCheckout(form: CheckoutForm, totalCents = 0): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (form.name.trim().length < 3) errors.name = 'Informe seu nome.';
  const digits = phoneDigits(form.phone);
  if (digits.length < 10 || digits.length > 11) errors.phone = 'Informe o WhatsApp com DDD, por exemplo (32) 99999-9999.';
  if (form.deliveryType === 'delivery' && form.address.trim().length < 8) {
    errors.address = 'Informe rua, número, bairro e um ponto de referência.';
  }
  const change = form.changeFor?.trim() ?? '';
  if (form.payment === 'dinheiro' && change) {
    const cents = parseBRLToCents(change);
    if (cents === null) errors.changeFor = 'Informe o valor do troco em reais, por exemplo 50,00.';
    else if (cents < totalCents) errors.changeFor = `O troco precisa ser para ${formatBRL(totalCents)} ou mais.`;
  }
  if ((form.notes?.trim().length ?? 0) > NOTES_MAX) errors.notes = `Use até ${NOTES_MAX} caracteres.`;
  return errors;
}

/* Monta o texto do pedido para o WhatsApp da loja. */
export function buildWhatsAppMessage(form: CheckoutForm, lines: CartLine[]): string {
  const rows = [
    `*NOVO PEDIDO - ${STORE.name.toUpperCase()}*`,
    '',
    `*Cliente:* ${form.name.trim()}`,
    `*WhatsApp:* ${formatPhone(form.phone)}`,
    `*Tipo:* ${form.deliveryType === 'delivery' ? 'Entrega em casa' : 'Retirada no balcão'}`,
  ];
  if (form.deliveryType === 'delivery') rows.push(`*Endereço/Referência:* ${form.address.trim()}`);
  if (form.payment) rows.push(`*Pagamento:* ${paymentText(form)}`);
  const notes = form.notes?.trim();
  if (notes) rows.push(`*Observações:* ${notes}`);
  rows.push('', '*ITENS DO PEDIDO:*');
  lines.forEach((line, index) => {
    rows.push(`${index + 1}. ${line.quantity}x *${line.name}* - ${formatBRL(line.unitCents * line.quantity)}`);
    if (line.details) rows.push(`   _${line.details}_`);
  });
  rows.push('', `*TOTAL A PAGAR: ${formatBRL(cartTotal(lines))}*`);
  return rows.join('\n');
}

/* Texto do pagamento; no dinheiro, diz se precisa de troco e para quanto. */
export function paymentText(form: CheckoutForm): string {
  if (!form.payment) return '';
  if (form.payment !== 'dinheiro') return PAYMENT_LABELS[form.payment];
  const cents = parseBRLToCents(form.changeFor?.trim() ?? '');
  return cents === null ? 'Dinheiro (sem troco)' : `Dinheiro (troco para ${formatBRL(cents)})`;
}

/* Link wa.me com o texto codificado. */
export function whatsAppUrl(text: string, phone: string = STORE.whatsapp): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
/* fim de order.ts */
