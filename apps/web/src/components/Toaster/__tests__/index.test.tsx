import React from 'react';
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import Toaster from '..';

vi.mock('../../../contexts/Notify', () => ({
  useNotify: vi.fn(),
}));

import { useNotify } from '../../../contexts/Notify';

type Notice = {
  id: string | number;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message?: string;
  duration?: number;
};

const makeNotice = (overrides: Partial<Notice> = {}): Notice => ({
  id: '1',
  type: 'success',
  title: 'Tudo certo',
  message: 'Operação concluída',
  duration: undefined,
  ...overrides,
});

describe('Toaster', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza título, mensagem e ícone', () => {
    const remove = vi.fn();
    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice()],
      remove,
    });

    const { container } = renderWithProviders(<Toaster />);

    screen.getByText(/tudo certo/i);
    screen.getByText(/operação concluída/i);

    expect(container.querySelector('svg')).toBeInTheDocument();

    screen.getByRole('button', { name: /fechar/i });
  });

  it('remove o aviso ao clicar no item (onMouseDown no container)', async () => {
    const remove = vi.fn();
    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ id: 'abc' })],
      remove,
    });

    renderWithProviders(<Toaster />);

    await userEvent.click(screen.getByText(/tudo certo/i));
    expect(remove).toHaveBeenCalledWith('abc');
  });

  it('remove ao clicar no botão "×" sem propagar (chama apenas 1 vez)', async () => {
    const remove = vi.fn();
    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ id: 'xyz' })],
      remove,
    });

    renderWithProviders(<Toaster />);

    await userEvent.click(screen.getByRole('button', { name: /fechar/i }));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith('xyz');
  });

  it('mostra mensagem padrão quando não há title nem message', () => {
    const remove = vi.fn();
    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ title: undefined, message: undefined })],
      remove,
    });

    renderWithProviders(<Toaster />);
    screen.getByText('Notificação');
  });

  it('renderiza progress quando duration > 0 e não renderiza quando ausente/<=0', () => {
    const remove = vi.fn();

    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ duration: 3000 })],
      remove,
    });

    const { rerender, container } = renderWithProviders(<Toaster />);
    expect(
      container.querySelector('[style*="animation-duration: 3000ms"]')
    ).toBeInTheDocument();

    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ duration: undefined })],
      remove,
    });
    rerender(<Toaster />);
    expect(
      container.querySelector('[style*="animation-duration"]')
    ).not.toBeInTheDocument();

    (useNotify as unknown as Mock).mockReturnValue({
      notices: [makeNotice({ duration: 0 })],
      remove,
    });
    rerender(<Toaster />);
    expect(
      container.querySelector('[style*="animation-duration"]')
    ).not.toBeInTheDocument();
  });
});
