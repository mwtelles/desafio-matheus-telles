import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import Modal from '../';

const ControlledModal: React.FC<React.ComponentProps<typeof Modal> & { onCloseSpy?: () => void }> = ({
  onClose,
  onCloseSpy,
  ...props
}) => {
  const [open, setOpen] = React.useState(props.open);
  const handleClose = () => {
    onCloseSpy?.();
    onClose?.();
    setOpen(false);
  };
  return <Modal {...props} open={open} onClose={handleClose} />;
};

function getCardAndOverlay() {
  const closeBtn = screen.getByRole('button', { name: '×' });
  let el: HTMLElement | null = closeBtn;
  while (el && !(el instanceof HTMLElement && (el as HTMLElement).style && (el as HTMLElement).style.width)) {
    el = el.parentElement;
  }
  const card = el as HTMLElement;
  const overlay = card?.parentElement as HTMLElement;
  return { card, overlay };
}

describe('Modal', () => {
  it('não renderiza quando open=false', () => {
    renderWithProviders(
      <Modal open={false} onClose={() => {}} title="Título">
        Conteúdo
      </Modal>
    );
    expect(screen.queryByText('Título')).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo')).not.toBeInTheDocument();
  });

  it('renderiza título, children e footer quando open=true', () => {
    renderWithProviders(
      <Modal open onClose={() => {}} title="Detalhes" footer={<div>Rodapé</div>}>
        Corpo do modal
      </Modal>
    );
    expect(screen.getByText('Detalhes')).toBeInTheDocument();
    expect(screen.getByText('Corpo do modal')).toBeInTheDocument();
    expect(screen.getByText('Rodapé')).toBeInTheDocument();
  });

  it('fecha ao clicar no botão de fechar (×) e desmonta', async () => {
    const spy = vi.fn();
    renderWithProviders(
      <ControlledModal open onClose={() => {}} onCloseSpy={spy} title="Fechar pelo X">
        Hello
      </ControlledModal>
    );

    await userEvent.click(screen.getByRole('button', { name: '×' }));
    expect(spy).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByText('Fechar pelo X')).not.toBeInTheDocument();
    });
  });

  it('fecha ao clicar no overlay (fora do card)', async () => {
    const spy = vi.fn();
    renderWithProviders(
      <ControlledModal open onClose={() => {}} onCloseSpy={spy} title="Overlay Close">
        Hello
      </ControlledModal>
    );

    const { overlay } = getCardAndOverlay();
    fireEvent.mouseDown(overlay);

    expect(spy).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText('Overlay Close')).not.toBeInTheDocument();
    });
  });

  it('não fecha ao clicar dentro do card (stopPropagation)', async () => {
    const spy = vi.fn();
    renderWithProviders(
      <ControlledModal open onClose={() => {}} onCloseSpy={spy} title="Dentro do Card">
        Clique aqui
      </ControlledModal>
    );

    const { card } = getCardAndOverlay();
    fireEvent.mouseDown(card);
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByText('Dentro do Card')).toBeInTheDocument();
  });

  it('fecha ao pressionar Escape e remove o listener após desmontar', async () => {
    const spy = vi.fn();
    renderWithProviders(
      <ControlledModal open onClose={() => {}} onCloseSpy={spy} title="Esc to close">
        Body
      </ControlledModal>
    );

    await userEvent.keyboard('{Escape}');
    expect(spy).toHaveBeenCalledTimes(1);

    await userEvent.keyboard('{Escape}');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('aplica prop width (número e string)', () => {
    const { rerender } = renderWithProviders(
      <Modal open onClose={() => {}} width={720} title="Width number">
        Content
      </Modal>
    );
    let { card } = getCardAndOverlay();
    expect(card.style.width).toBe('720px');

    rerender(
      <Modal open onClose={() => {}} width="40rem" title="Width string">
        Content
      </Modal>
    );
    ({ card } = getCardAndOverlay());
    expect(card.style.width).toBe('40rem');
  });
});
