import * as S from './style'
import React from 'react'
import Navigation from '../../components/Navigation'
import Logo from '../../components/Logo'

type Props = {
  children: React.ReactNode
  title?: string
  subtitle?: string
}

const DashboardLayout: React.FC<Props> = ({ children, title, subtitle }) => {

  return (
    <S.Page
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <S.GlowA
        initial={{ x: -220, y: -160, scale: 1 }}
        animate={{ x: [-220, -180, -240, -220], y: [-160, -120, -180, -160], scale: [1, 1.03, 0.98, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <S.GlowB
        initial={{ x: 200, y: 140, scale: 1 }}
        animate={{ x: [200, 160, 240, 200], y: [140, 180, 100, 140], scale: [1, 1.02, 0.97, 1] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />

      <S.Header
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <S.HeaderInner>
          <S.Brand>
            <Logo />
            <S.BrandDivider />
            <em>Dashboard</em>
          </S.Brand>
          <S.NavWrap>
            <Navigation />
          </S.NavWrap>
        </S.HeaderInner>
      </S.Header>

      <S.Main
        initial={{ y: 12, opacity: 0, filter: 'blur(6px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
      >
        {(title || subtitle) && (
          <S.PageHeader>
            {title && <S.PageTitle>{title}</S.PageTitle>}
            {subtitle && <S.PageSubtitle>{subtitle}</S.PageSubtitle>}
          </S.PageHeader>
        )}

        <S.Content>{children}</S.Content>
      </S.Main>
    </S.Page>
  )
}

export default DashboardLayout
