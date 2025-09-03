import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import AssignorCombo from '../';

vi.mock('../../../services/assignors', () => ({
    listAssignors: vi.fn(),
}));
import { listAssignors } from '../../../services/assignors';
import { useState } from 'react';
const mockedList = vi.mocked(listAssignors);

type Assignor = {
    id: string;
    name: string;
    document: string;
    email: string;
    phone: string;
};

const MOCK_ASSIGNORS: Assignor[] = [
    { id: '1', name: 'ACME LTDA', document: '12.345.678/0001-90', email: 'acme@ex.com', phone: '123456789' },
    { id: '2', name: 'Beta S/A', document: '11.222.333/0001-44', email: 'beta@ex.com', phone: '123456789' },
    { id: '3', name: 'Céu Azul', document: '22.333.444/0001-55', email: 'ceu@ex.com', phone: '123456789' },
];

describe('AssignorCombo', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockedList.mockResolvedValue(MOCK_ASSIGNORS);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renderiza e carrega opções do serviço', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());

        await userEvent.click(control);

        expect(await screen.findByText(/ACME LTDA/i)).toBeInTheDocument();
        expect(screen.getByText(/Beta S\/A/i)).toBeInTheDocument();
        expect(screen.getByText(/Céu Azul/i)).toBeInTheDocument();
    });

    it('foca o campo de busca ao abrir', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);

        const search = await screen.findByPlaceholderText(/Buscar por nome, doc, email/i);
        await waitFor(() => expect(search).toHaveFocus());
    });

    it('filtra por texto digitado', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);

        const search = await screen.findByPlaceholderText(/Buscar por nome, doc, email/i);
        await userEvent.type(search, 'beta');

        const listbox = screen.getByRole('listbox');
        expect(within(listbox).getByText(/Beta S\/A/i)).toBeInTheDocument();
        expect(within(listbox).queryByText(/ACME LTDA/i)).not.toBeInTheDocument();
        expect(within(listbox).queryByText(/Céu Azul/i)).not.toBeInTheDocument();
    });

    it('seleciona uma opção por clique e dispara onChange, fechando o popover', async () => {
        const onChange = vi.fn();

        function Harness() {
            const [val, setVal] = useState<string | undefined>(undefined);
            return (
                <AssignorCombo
                    value={val}
                    onChange={(id) => {
                        onChange(id);
                        setVal(id);
                    }}
                    placeholder="Escolha"
                />
            );
        }

        renderWithProviders(<Harness />);

        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);

        const option = await screen.findByText(/Beta S\/A/i);
        await userEvent.click(option);

        expect(onChange).toHaveBeenCalledWith('2');

        await waitFor(() => {
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        await waitFor(() => {
            expect(screen.getByRole('button')).toHaveTextContent(/Beta S\/A/i);
        });
    });


    it('navega por teclado (setas) e seleciona com Enter', async () => {
        const onChange = vi.fn();
        renderWithProviders(<AssignorCombo onChange={onChange} />);

        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        control.focus();
        await userEvent.keyboard('{Enter}');
        expect(await screen.findByRole('listbox')).toBeInTheDocument();

        await userEvent.keyboard('{ArrowDown}');
        await userEvent.keyboard('{Enter}');

        expect(onChange).toHaveBeenCalledWith('2');
    });

    it('navega por teclado corretamente (corrigido)', async () => {
        const onChange = vi.fn();
        renderWithProviders(<AssignorCombo onChange={onChange} />);

        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);
        await screen.findByRole('listbox');

        await userEvent.keyboard('{ArrowDown}');
        await userEvent.keyboard('{Enter}');

        expect(onChange).toHaveBeenCalledWith('2');
    });

    it('fecha com Escape e com clique fora', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);
        expect(await screen.findByRole('listbox')).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());

        await userEvent.click(control);
        await screen.findByRole('listbox');

        await userEvent.click(document.body);
        await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    });

    it('não abre quando disabled=true', async () => {
        renderWithProviders(<AssignorCombo disabled />);
        await userEvent.click(screen.getByRole('button'));
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('mostra o valor selecionado inicial (value controlado)', async () => {
        mockedList.mockResolvedValue(MOCK_ASSIGNORS);
        renderWithProviders(<AssignorCombo value="3" />);

        await waitFor(() => {
            expect(screen.getByRole('button')).toHaveTextContent(/Céu Azul/i);
        });
    });

    it('mostra mensagens de vazio quando filtro não encontra resultados', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);

        const search = await screen.findByPlaceholderText(/Buscar por nome, doc, email/i);
        await userEvent.type(search, 'não existe aqui');

        expect(await screen.findByText(/Nenhum cedente encontrado\./i)).toBeInTheDocument();
    });

    it('exibe "Carregando…" no controle durante fetch inicial (sem abrir popover)', async () => {
        let resolveFn!: (v: Assignor[]) => void;
        mockedList.mockImplementation(() => new Promise<Assignor[]>((res) => (resolveFn = res)));

        renderWithProviders(<AssignorCombo placeholder="Selecione um cedente" />);

        const control = screen.getByRole('button');
        expect(control).toBeDisabled();
        within(control).getByText(/Carregando…/i);

        await userEvent.click(control);
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

        resolveFn(MOCK_ASSIGNORS);
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);
        expect(await screen.findByText(/ACME LTDA/i)).toBeInTheDocument();
    });

    it('não quebra ao disparar resize/scroll com o popover aberto', async () => {
        renderWithProviders(<AssignorCombo />);
        const control = screen.getByRole('button');
        await waitFor(() => expect(control).toBeEnabled());
        await userEvent.click(control);
        await screen.findByRole('listbox');

        await act(async () => {
            window.dispatchEvent(new Event('resize'));
            window.dispatchEvent(new Event('scroll', { bubbles: true }));
        });

        expect(screen.getByRole('listbox')).toBeInTheDocument();
    });
});
