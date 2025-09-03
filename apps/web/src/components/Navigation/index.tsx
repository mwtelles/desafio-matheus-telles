import { useRouterState } from '@tanstack/react-router'
import * as S from './style'

const Navigation: React.FC = () => {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const status = (to: string) => (pathname === to ? 'active' : 'idle')

  return (
    <S.Bar>
      <S.Pill to="/" data-status={status('/')}>Home</S.Pill>
      <S.Pill to="/integrations/payable" data-status={status('/integrations/payable')}>
        Cadastrar Payable
      </S.Pill>
    </S.Bar>
  )
}

export default Navigation
