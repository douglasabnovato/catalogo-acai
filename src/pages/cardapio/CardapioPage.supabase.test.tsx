/*
 * CardapioPage.supabase.test.tsx · com o Supabase ligado, a tela não diz que o site não guarda os dados.
 */
import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CardapioPage } from './CardapioPage';

vi.mock('../../shared/api/supabase', () => ({ supabase: { from: vi.fn() } }));

it('só diz que não guarda os dados quando não há banco ligado', async () => {
  const user = userEvent.setup();
  render(<CardapioPage />);
  await user.click(screen.getByRole('button', { name: 'Adicionar: Esfirra Carne' }));
  await user.click(screen.getByRole('button', { name: /Ver pedido/ }));
  const dialog = screen.getByRole('dialog', { name: 'Seu pedido' });
  expect(dialog).toHaveTextContent('Use dados fictícios.');
  expect(dialog).not.toHaveTextContent('não os guarda');
});
/* fim de CardapioPage.supabase.test.tsx */
