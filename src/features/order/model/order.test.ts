/*
 * order.test.ts · preço do açaí, validação do checkout e mensagem do WhatsApp.
 */
import { describe, expect, it } from 'vitest';
import { acaiPriceCents, extrasText, formatPhone, validateCheckout, buildWhatsAppMessage, whatsAppUrl, parseBRLToCents, paymentText, NOTES_MAX, type CheckoutForm } from './order';

describe('acaiPriceCents', () => {
  it('não cobra os 3 primeiros acompanhamentos', () => {
    expect(acaiPriceCents(1790, 3, false)).toBe(1790);
  });
  it('cobra R$ 2,00 por adicional e R$ 9,00 de whey', () => {
    expect(acaiPriceCents(1790, 5, true)).toBe(1790 + 400 + 900);
  });
});

describe('extrasText', () => {
  it('usa singular e plural, com o valor somado', () => {
    expect(extrasText(0)).toBe('');
    expect(extrasText(1).replace(/\u00a0/g, ' ')).toBe('1 adicional (R$ 2,00)');
    expect(extrasText(3).replace(/\u00a0/g, ' ')).toBe('3 adicionais (R$ 6,00)');
  });
});

describe('formatPhone', () => {
  it('formata celular e fixo com DDD, venha como vier digitado', () => {
    for (const typed of ['32999990000', ' 32 99999 0000 ', '(32) 99999-0000']) expect(formatPhone(typed)).toBe('(32) 99999-0000');
    expect(formatPhone('3233330000')).toBe('(32) 3333-0000');
  });
  it('tira o 55 do Brasil e guarda o 55 que é DDD', () => {
    for (const typed of ['+55 32 99999-0000', '+55 (32) 99999-0000', '5532999990000', '(+55) 32 99999-0000']) expect(formatPhone(typed)).toBe('(32) 99999-0000');
    expect(formatPhone('+55 32 3333-0000')).toBe('(32) 3333-0000');
    for (const typed of ['55 99999-0000', '+55 55 99999-0000', '5555999990000']) expect(formatPhone(typed)).toBe('(55) 99999-0000');
    expect(formatPhone('55 3333-0000')).toBe('(55) 3333-0000');
  });
  it('não mexe no que não tem DDD e número completos', () => {
    expect(formatPhone(' 99990000 ')).toBe('99990000');
  });
});

describe('validateCheckout', () => {
  it('exige nome, telefone com DDD e endereço na entrega', () => {
    const errors = validateCheckout({ name: 'Jo', phone: '9999', deliveryType: 'delivery', address: '' });
    expect(Object.keys(errors).sort()).toEqual(['address', 'name', 'phone']);
  });
  it('aceita o telefone com +55 e recusa o curto, o longo e o que tem +55 mas não tem DDD', () => {
    const errorOf = (phone: string) => validateCheckout({ name: 'Ana Lima', phone, deliveryType: 'retirada', address: '' }).phone;
    for (const typed of ['+55 32 99999-0000', '5532999990000', '553233330000', '55 99999-0000', '+55 55 3333-0000']) expect(errorOf(typed)).toBeUndefined();
    for (const typed of ['99999-0000', '+55 99999-0000', '+55 32 99999-00001', '55', '32999990000111', '(55) 99999-00001']) expect(errorOf(typed)).toContain('com DDD');
  });
  it('dispensa endereço na retirada', () => {
    expect(validateCheckout({ name: 'Ana Lima', phone: '(32) 99999-0000', deliveryType: 'retirada', address: '' })).toEqual({});
  });
});

describe('buildWhatsAppMessage', () => {
  it('lista quantidade, subtotal em pt-BR e total', () => {
    const text = buildWhatsAppMessage(
      { name: 'Ana Lima', phone: '32999990000', deliveryType: 'retirada', address: '' },
      [{ key: 'k', name: 'Esfirra Carne', unitCents: 950, details: '', quantity: 2 }],
    );
    expect(text).toContain('2x *Esfirra Carne* - R$ 19,00');
    expect(text).toContain('*TOTAL A PAGAR: R$ 19,00*');
    expect(text).toContain('Retirada no balcão');
    expect(text).toContain('*WhatsApp:* (32) 99999-0000');
    expect(text).not.toContain('Endereço');
  });
  it('codifica o texto no link wa.me', () => {
    expect(whatsAppUrl('a b&c', '5532000000000')).toBe('https://wa.me/5532000000000?text=a%20b%26c');
  });
});
const base: CheckoutForm = { name: 'Ana Lima', phone: '32999990000', deliveryType: 'retirada', address: '' };
const esfirra = [{ key: 'k', name: 'Esfirra Carne', unitCents: 950, details: '', quantity: 2 }];

describe('pagamento e observações', () => {
  it('lê valores em reais no formato brasileiro', () => {
    expect(parseBRLToCents('50')).toBe(5000);
    expect(parseBRLToCents('R$\u00a01.050,5')).toBe(105050);
    expect(parseBRLToCents('cinquenta')).toBeNull();
    expect(parseBRLToCents('')).toBeNull();
  });
  it('recusa troco menor que o total ou que não é valor', () => {
    expect(validateCheckout({ ...base, payment: 'dinheiro', changeFor: '10' }, 1900).changeFor).toContain('R$ 19,00');
    expect(validateCheckout({ ...base, payment: 'dinheiro', changeFor: 'abc' }, 1900).changeFor).toContain('50,00');
    expect(validateCheckout({ ...base, payment: 'dinheiro', changeFor: '20' }, 1900)).toEqual({});
    expect(validateCheckout({ ...base, payment: 'pix', changeFor: '1' }, 1900)).toEqual({});
  });
  it('limita a observação', () => {
    expect(validateCheckout({ ...base, notes: 'x'.repeat(NOTES_MAX + 1) }).notes).toBeDefined();
  });
  it('escreve pagamento, troco e observação na mensagem', () => {
    expect(paymentText({ ...base, payment: 'dinheiro', changeFor: '' })).toBe('Dinheiro (sem troco)');
    const text = buildWhatsAppMessage({ ...base, payment: 'dinheiro', changeFor: '50', notes: '  sem cebola ' }, esfirra);
    expect(text).toContain('*Pagamento:* Dinheiro (troco para R$ 50,00)');
    expect(text).toContain('*Observações:* sem cebola');
    const pix = buildWhatsAppMessage({ ...base, payment: 'pix', notes: '   ' }, esfirra);
    expect(pix).toContain('*Pagamento:* Pix');
    expect(pix).not.toContain('Observações');
  });
});
/* fim de order.test.ts */
