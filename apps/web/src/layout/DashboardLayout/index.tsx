import * as S from './style'
import React from 'react'
import { useAuth } from '../../contexts/Auth'

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logout } = useAuth()
  return (
    <>
      <S.Header>
        <S.Title>Bankme — Dashboard</S.Title>
        <button onClick={logout}>Sair</button>
      </S.Header>
      <S.Main>{children}</S.Main>
    </>
  )
}

export default DashboardLayout
