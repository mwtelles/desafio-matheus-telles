import React, { useCallback, useRef } from 'react'
import { useRouterState } from '@tanstack/react-router'
import * as S from './style'
import ProfileDropdown from '../ProfileDropdown'
import { useAuth } from '../../contexts/Auth'

const routes = [
  { to: '/dashboard', label: 'Painel' },
  { to: '/assignors', label: 'Cedentes' },
]

const Navigation: React.FC = () => {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { user, logout } = useAuth() as any;

  const isActive = useCallback(
    (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to)),
    [pathname],
  )

  const pillRefs = useRef<HTMLAnchorElement[]>([])
  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const refs = pillRefs.current.filter(Boolean)
    const idx = refs.findIndex((el) => el === document.activeElement)
    if (idx === -1) return
    e.preventDefault()
    const next = e.key === 'ArrowRight' ? (idx + 1) % refs.length : (idx - 1 + refs.length) % refs.length
    refs[next]?.focus()
  }

  return (
    <S.Container role="navigation" aria-label="Navegação principal">
      <S.Leading aria-hidden />

      <S.Center>
        <S.Bar role="tablist" aria-label="Rotas" onKeyDown={onKeyDown}>
          {routes.map(({ to, label }, i) => {
            const active = isActive(to)
            return (
              <S.Pill
                key={to}
                to={to}
                ref={(el) => (pillRefs.current[i] = el!)}
                data-status={active ? 'active' : 'idle'}
                role="tab"
                aria-selected={active}
                aria-current={active ? 'page' : undefined}
              >
                {active && <S.ActiveBg layoutId="active-pill" />}
                <span>{label}</span>
              </S.Pill>
            )
          })}
        </S.Bar>
      </S.Center>

      <S.Trailing>
        <ProfileDropdown user={user} onLogout={logout} />
      </S.Trailing>
    </S.Container>
  )
}

export default Navigation
