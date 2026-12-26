/*
 * CardapioPage.test.tsx · fluxo principal: adicionar, editar o carrinho, validar e enviar pelo WhatsApp.
 */
import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CardapioPage, SEARCH_STATUS_DELAY_MS } from './CardapioPage';

describe('CardapioPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'open').mockReturnValue(null);
  });

  it('avisa que é demonstração na página, antes do envio e depois dele', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    expect(screen.getByText(/o pedido não é preparado nem entregue/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    await user.click(screen.getByRole('button', { name: /Ver pedido/ }));
    const dialog = screen.getByRole('dialog', { name: 'Seu pedido' });
    const send = within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ });
    expect(send).toHaveAccessibleDescription(/O pedido não é preparado nem entregue/);
    expect(dialog).toHaveTextContent('o site não os guarda');
    await user.type(within(dialog).getByLabelText(/Seu nome/), 'Ana Lima');
    await user.type(within(dialog).getByLabelText(/WhatsApp/), '(32) 99999-0000');
    await user.click(within(dialog).getByRole('button', { name: 'Retirada no balcão' }));
    await user.click(send);
    expect(screen.getByRole('dialog', { name: 'Pedido pronto para envio!' })).toHaveTextContent('nada será preparado nem entregue');
  });

  it('mantém o pedido ao recarregar a página e limpa depois do envio', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    unmount();

    render(<CardapioPage />);
    expect(screen.getByText('1 item no pedido')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ver pedido/ }));
    const dialog = screen.getByRole('dialog', { name: 'Seu pedido' });
    await user.type(within(dialog).getByLabelText(/Seu nome/), 'Ana Lima');
    await user.type(within(dialog).getByLabelText(/WhatsApp/), '(32) 99999-0000');
    await user.click(within(dialog).getByRole('button', { name: 'Retirada no balcão' }));
    await user.click(within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ }));
    expect(localStorage.getItem('garagem-carrinho')).toBeNull();
  });

  it('adiciona itens, ajusta quantidade e envia o pedido validado', async () => {
    const user = userEvent.setup();
    const count = vi.fn();
    window.goatcounter = { count };
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    expect(screen.getByText('2 itens no pedido')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver pedido/ }));
    const dialog = screen.getByRole('dialog', { name: 'Seu pedido' });
    await user.click(within(dialog).getByRole('button', { name: 'Diminuir Esfirra Carne' }));
    expect(within(dialog).getByText('Quantidade: 1')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ }));
    expect(within(dialog).getByText('Informe seu nome.')).toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText(/Seu nome/), 'Ana Lima');
    await user.type(within(dialog).getByLabelText(/WhatsApp/), '(32) 99999-0000');
    await user.click(within(dialog).getByRole('button', { name: 'Retirada no balcão' }));
    await user.click(within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ }));

    expect(window.open).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith({ path: 'catalogo-acai/pedido-enviado', title: 'catalogo-acai/pedido-enviado', event: true });
    const url = decodeURIComponent(String(vi.mocked(window.open).mock.calls[0][0]));
    expect(url).toContain('1x *Esfirra Carne*');
    expect(screen.getByRole('dialog', { name: 'Pedido pronto para envio!' })).toBeInTheDocument();
  });

  it('monta o açaí mostrando o custo dos adicionais', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Montar copo: Açaí 300ml' }));
    const dialog = screen.getByRole('dialog', { name: 'Açaí 300ml' });
    for (const topping of ['Granola', 'Paçoca', 'Mel', 'Chantily']) {
      await user.click(within(dialog).getByRole('button', { name: topping }));
    }
    expect(within(dialog).getByText(/19,90/)).toBeInTheDocument();
    expect(within(dialog).getByText('inclui 1 adicional (R$ 2,00)')).toBeInTheDocument();
    expect(within(dialog).getByRole('note')).toHaveTextContent('Valor dos adicionais ilustrativo');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('pede troco válido no dinheiro e leva pagamento e observação ao WhatsApp', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    await user.click(screen.getByRole('button', { name: /Ver pedido/ }));
    const dialog = screen.getByRole('dialog', { name: 'Seu pedido' });
    await user.type(within(dialog).getByLabelText(/Seu nome/), 'Ana Lima');
    await user.type(within(dialog).getByLabelText(/WhatsApp/), '(32) 99999-0000');
    await user.click(within(dialog).getByRole('button', { name: 'Retirada no balcão' }));
    expect(within(dialog).getByRole('button', { name: 'Pix' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(dialog).queryByLabelText(/Troco para/)).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Dinheiro' }));
    await user.type(within(dialog).getByLabelText(/Troco para/), '5');
    await user.click(within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ }));
    expect(window.open).not.toHaveBeenCalled();
    expect(within(dialog).getByLabelText(/Troco para/)).toHaveFocus();
    expect(within(dialog).getByText(/O troco precisa ser para R\$\s9,50 ou mais/)).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText(/Troco para/));
    await user.type(within(dialog).getByLabelText(/Troco para/), '20');
    await user.type(within(dialog).getByLabelText(/Observações/), 'Bem quente');
    await user.click(within(dialog).getByRole('button', { name: /Enviar no WhatsApp/ }));
    const url = decodeURIComponent(String(vi.mocked(window.open).mock.calls[0][0]));
    expect(url).toMatch(/\*Pagamento:\* Dinheiro \(troco para R\$\s20,00\)/);
    expect(url).toContain('*Observações:* Bem quente');
  });

  it('filtra por categoria', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Combos' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });
});
/* Busca por nome (#17): com resultado, sem resultado, com acento, a categoria ativa e o botão de limpar */
describe('CardapioPage · busca', () => {
  const produtos = () => within(screen.getByRole('main')).queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  const resultado = () => document.getElementById('busca-resultado')?.textContent;

  it('o campo tem rótulo visível e fica dentro de uma região de busca', () => {
    render(<CardapioPage />);
    const campo = screen.getByRole('searchbox', { name: 'Buscar no cardápio' });
    expect(screen.getByRole('search')).toContainElement(campo);
    // O resultado é um status ligado ao campo pela descrição
    expect(document.getElementById('busca-resultado')).toHaveAttribute('role', 'status');
    expect(campo).toHaveAttribute('aria-describedby', 'busca-resultado');
    expect(resultado()).toBe('');
  });

  it('"acai" sem acento acha os 6 açaís e anuncia a quantidade', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'acai');
    expect(produtos()).toEqual(['Açaí 300ml', 'Açaí 400ml', 'Açaí 500ml', 'Açaí 700ml', 'Açaí 1 Litro', 'Açaí Barra 1 Kg']);
    await waitFor(() => expect(resultado()).toBe('6 produtos encontrados.'));
  });

  it('com acento e maiúsculas, acha o mesmo produto', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'MARACUJÁ');
    expect(produtos()).toEqual(['Suco ou Vitamina - Maracujá']);
    await waitFor(() => expect(resultado()).toBe('1 produto encontrado.'));
  });

  it('respeita a categoria ativa e diz qual é', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Para Casa' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'açaí');
    expect(produtos()).toEqual(['Açaí 1 Litro', 'Açaí Barra 1 Kg']);
    await waitFor(() => expect(resultado()).toBe('2 produtos encontrados em Para Casa.'));
  });

  it('sem resultado, diz "Nenhum produto encontrado", e "Limpar a busca" volta a lista e o foco ao campo', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    const campo = screen.getByRole('searchbox', { name: 'Buscar no cardápio' });
    await user.type(campo, 'pizza');
    expect(produtos()).toEqual([]);
    await waitFor(() => expect(resultado()).toBe('Nenhum produto encontrado.'));
    expect(screen.getByText('Nada com “pizza”.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpar a busca' }));
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();
    expect(produtos()).toHaveLength(31);
    expect(resultado()).toBe('');
    expect(screen.queryByRole('button', { name: 'Limpar a busca' })).toBeNull();
  });

  it('sem resultado numa categoria, o aviso diz a categoria', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.click(screen.getByRole('button', { name: 'Sucos e Vitaminas' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'coxinha');
    expect(screen.getByText('Nada com “coxinha” em Sucos e Vitaminas.')).toBeInTheDocument();
  });

  it('o produto achado vai ao pedido como antes', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'esfirra carne');
    await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
    expect(screen.getByText('1 item no pedido')).toBeInTheDocument();
  });
});
/* R19 do #62: o status espera a pausa na digitação, diz a categoria também sem resultado, e espaços não buscam */
describe('CardapioPage · status da busca', () => {
  const produtos = () => within(screen.getByRole('main')).queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  const resultado = () => document.getElementById('busca-resultado')?.textContent;
  afterEach(() => vi.useRealTimers());
  /* Digita letra a letra, como o teclado, sem o userEvent (que trava com o relógio falso), com 100 ms entre as teclas */
  const digitar = async (texto: string) => {
    const campo = screen.getByRole('searchbox', { name: 'Buscar no cardápio' });
    for (let i = 1; i <= texto.length; i += 1) {
      fireEvent.change(campo, { target: { value: texto.slice(0, i) } });
      await act(async () => { vi.advanceTimersByTime(100); });
    }
  };

  it('ao digitar "acai 1 litro", a lista muda na hora e o status fala uma vez só, depois da pausa', async () => {
    vi.useFakeTimers();
    render(<CardapioPage />);
    const falas: string[] = [];
    const observador = new MutationObserver(() => falas.push(resultado() ?? ''));
    observador.observe(document.getElementById('busca-resultado')!, { childList: true, subtree: true, characterData: true });
    // 12 teclas em 1,2 s: cada uma reinicia a espera, então nada é dito enquanto a pessoa digita
    await digitar('acai 1 litro');
    expect(produtos()).toEqual(['Açaí 1 Litro']);
    expect(resultado()).toBe('');
    await act(async () => { vi.advanceTimersByTime(SEARCH_STATUS_DELAY_MS - 100 - 1); });
    expect(resultado()).toBe('');
    await act(async () => { vi.advanceTimersByTime(1); });
    expect(resultado()).toBe('1 produto encontrado.');
    expect(falas).toEqual(['1 produto encontrado.']);
    observador.disconnect();
  });

  it('sem resultado, trocar de categoria muda o status na hora, com o nome dela', async () => {
    const user = userEvent.setup();
    render(<CardapioPage />);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'pizza');
    await waitFor(() => expect(resultado()).toBe('Nenhum produto encontrado.'));
    await user.click(screen.getByRole('button', { name: 'Combos' }));
    expect(resultado()).toBe('Nenhum produto encontrado em Combos.');
    await user.click(screen.getByRole('button', { name: 'Sucos e Vitaminas' }));
    expect(resultado()).toBe('Nenhum produto encontrado em Sucos e Vitaminas.');
    // E com resultado também: a troca não espera a pausa
    await user.click(screen.getByRole('button', { name: 'Todos' }));
    await user.clear(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'acai');
    await user.click(screen.getByRole('button', { name: 'Açaís' }));
    expect(resultado()).toBe('4 produtos encontrados em Açaís.');
  });

  it('só espaços não buscam: a lista fica inteira e nada é anunciado', async () => {
    vi.useFakeTimers();
    render(<CardapioPage />);
    await digitar('   ');
    await act(async () => { vi.advanceTimersByTime(SEARCH_STATUS_DELAY_MS * 2); });
    expect(produtos()).toHaveLength(31);
    expect(resultado()).toBe('');
    expect(screen.queryByText('Nenhum produto encontrado')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Limpar a busca' })).toBeNull();
  });
});
/* fim de CardapioPage.test.tsx */
