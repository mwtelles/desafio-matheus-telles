import React, { forwardRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import Navigation from '../';

vi.mock('@tanstack/react-router', () => {
  const Link = forwardRef<
    HTMLAnchorElement,
    React.ComponentProps<'a'> & { to?: string }
  >(({ to, ...rest }, ref) => (
    <a ref={ref} href={typeof to === 'string' ? to : '#'} {...rest} />
  ));
  (Link as any).displayName = 'Link';

  return {
    Link,
    useRouterState: vi.fn(),
  };
});


vi.mock('../../../contexts/Auth', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@ex.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('../../ProfileDropdown', () => ({
  __esModule: true,
  default: ({ user, onLogout }: any) => (
    <div data-testid="profile">
      <span>{user?.name}</span>
      <button onClick={onLogout}>Sair</button>
    </div>
  ),
}));

import { useRouterState } from '@tanstack/react-router';
const mockedUseRouterState = vi.mocked(useRouterState);

const mockPathname = (path: string) => {
  mockedUseRouterState.mockImplementation(({ select }: any) =>
    select({ location: { pathname: path } })
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  mockPathname('/dashboard');
});

describe('Navigation', () => {
  it('renderiza landmark e abas (Painel/Cedentes)', () => {
    renderWithProviders(<Navigation />);

    expect(
      screen.getByRole('navigation', { name: /Navegação principal/i })
    ).toBeInTheDocument();

    const tablist = screen.getByRole('tablist', { name: /Rotas/i });
    expect(tablist).toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'Painel' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Cedentes' })).toBeInTheDocument();
  });

  it('marca a rota ativa conforme o pathname (/dashboard)', () => {
    mockPathname('/dashboard');
    renderWithProviders(<Navigation />);

    const tabPainel = screen.getByRole('tab', { name: 'Painel' });
    const tabCedentes = screen.getByRole('tab', { name: 'Cedentes' });

    expect(tabPainel).toHaveAttribute('aria-selected', 'true');
    expect(tabPainel).toHaveAttribute('aria-current', 'page');
    expect(tabCedentes).toHaveAttribute('aria-selected', 'false');
    expect(tabCedentes).not.toHaveAttribute('aria-current');
  });

  it('marca a rota ativa conforme o pathname (/assignors)', () => {
    mockPathname('/assignors');
    renderWithProviders(<Navigation />);

    const tabPainel = screen.getByRole('tab', { name: 'Painel' });
    const tabCedentes = screen.getByRole('tab', { name: 'Cedentes' });

    expect(tabCedentes).toHaveAttribute('aria-selected', 'true');
    expect(tabCedentes).toHaveAttribute('aria-current', 'page');
    expect(tabPainel).toHaveAttribute('aria-selected', 'false');
    expect(tabPainel).not.toHaveAttribute('aria-current');
  });

  it('navega foco com setas esquerda/direita entre as abas', async () => {
    renderWithProviders(<Navigation />);
    const [tabPainel, tabCedentes] = screen.getAllByRole('tab');

    (tabPainel as HTMLElement).focus();
    expect(tabPainel).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(tabCedentes).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(tabPainel).toHaveFocus();
  });

  it('mostra o ProfileDropdown mock e aciona logout ao clicar em "Sair"', async () => {
    const useAuthMod = await import('../../../contexts/Auth');
    const spyLogout = vi.fn();
    vi.spyOn(useAuthMod, 'useAuth').mockReturnValue({
      user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@ex.com' },
      logout: spyLogout,
    } as any);

    renderWithProviders(<Navigation />);

    screen.getByText('Ada Lovelace');

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(spyLogout).toHaveBeenCalledTimes(1);
  });
});
