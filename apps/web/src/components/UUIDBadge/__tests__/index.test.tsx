import React from 'react';
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../test-utils/render';
import UUIDBadge from '..';

describe('UUIDBadge', () => {
  let writeTextMock: Mock;

  beforeEach(() => {
    vi.restoreAllMocks();
    writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });
  });

  it('renderiza o valor e o botão "Copiar"; não mostra "Gerar novo" sem onRegenerate', () => {
    renderWithProviders(<UUIDBadge value="123e4567-e89b-12d3-a456-426614174000" />);

    screen.getByText('123e4567-e89b-12d3-a456-426614174000');
    screen.getByRole('button', { name: /copiar/i });
    expect(screen.queryByRole('button', { name: /gerar novo/i })).not.toBeInTheDocument();
  });

  it('copia para a área de transferência e alterna para "Copiado", voltando depois', async () => {
    renderWithProviders(<UUIDBadge value="abc-def" />);

    const btn = screen.getByRole('button', { name: /copiar/i });
    fireEvent.click(btn);

    expect(writeTextMock).toHaveBeenCalledWith('abc-def');

    await screen.findByRole('button', { name: /copiado/i });

    await waitFor(
      () => expect(screen.getByRole('button', { name: /copiar/i })).toBeInTheDocument(),
      { timeout: 3000 }
    );
  });

  it('mostra "Gerar novo" quando onRegenerate é passado e dispara callback ao clicar', async () => {
    const onRegenerate = vi.fn();
    renderWithProviders(<UUIDBadge value="x" onRegenerate={onRegenerate} />);

    const regen = await screen.findByRole('button', { name: /gerar novo/i });
    fireEvent.click(regen);
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  it('se falhar ao copiar (reject), permanece "Copiar" e não vira "Copiado"', async () => {
    (navigator.clipboard.writeText as Mock).mockRejectedValueOnce(new Error('fail'));
    renderWithProviders(<UUIDBadge value="falha" />);

    const btn = screen.getByRole('button', { name: /copiar/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /copiar/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /copiado/i })).not.toBeInTheDocument();
    });
  });
});
