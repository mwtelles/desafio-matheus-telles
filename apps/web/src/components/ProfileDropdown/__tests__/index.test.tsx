import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import ProfileDropdown from '../';

describe('ProfileDropdown', () => {
    const user = { name: 'Ada Lovelace', email: 'ada@ex.com' };

    it('renderiza nome, email e iniciais quando não há avatar', () => {
        renderWithProviders(<ProfileDropdown user={user} />);

        const trigger = screen.getByRole('button');
        within(trigger).getByText(/Ada Lovelace/i);
        within(trigger).getByText(/ada@ex\.com/i);
        within(trigger).getByText('AL');

        expect(screen.queryByRole('img', { name: /ada lovelace/i })).not.toBeInTheDocument();
    });

    it('usa avatar quando avatarUrl está presente', () => {
        renderWithProviders(
            <ProfileDropdown user={{ ...user, avatarUrl: 'https://example.com/a.png' }} />
        );
        expect(screen.getByRole('img', { name: /ada lovelace/i })).toBeInTheDocument();
        expect(screen.queryByText('AL')).not.toBeInTheDocument();
    });

    it('abre/fecha ao clicar; fecha com clique fora e com Escape', async () => {
        renderWithProviders(<ProfileDropdown user={user} />);

        const trigger = screen.getByRole('button');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await userEvent.click(trigger);
        expect(screen.getByRole('menu')).toBeInTheDocument();
        expect(trigger).toHaveAttribute('aria-expanded', 'true');

        await userEvent.click(document.body);
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await userEvent.click(trigger);
        expect(screen.getByRole('menu')).toBeInTheDocument();
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    });

    it('aciona onLogout ao clicar em "Sair" e fecha o menu', async () => {
        const onLogout = vi.fn();
        renderWithProviders(<ProfileDropdown user={user} onLogout={onLogout} />);

        const trigger = screen.getByRole('button');
        await userEvent.click(trigger);

        const sair = screen.getByRole('menuitem', { name: /sair/i });
        await userEvent.click(sair);

        expect(onLogout).toHaveBeenCalledTimes(1);

        await userEvent.click(document.body);
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    });

    it('usa "Usuário" e iniciais "U" quando não há nome nem email', () => {
        renderWithProviders(<ProfileDropdown user={undefined} />);
        const trigger = screen.getByRole('button');
        within(trigger).getByText(/Usuário/i);
        within(trigger).getByText('U');
    });
});
