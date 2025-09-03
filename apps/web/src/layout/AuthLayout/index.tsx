import * as S from './style'
import React from 'react'

type Props = { title?: string; children: React.ReactNode }

const AuthLayout: React.FC<Props> = ({ title, children }) => {
  return (
    <S.Container initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <S.GlowA
        initial={{ x: -200, y: -120, scale: 1 }}
        animate={{ x: [-200, -160, -220, -200], y: [-120, -80, -140, -120], scale: [1, 1.05, 0.98, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <S.GlowB
        initial={{ x: 180, y: 120, scale: 1 }}
        animate={{ x: [180, 140, 220, 180], y: [120, 160, 80, 120], scale: [1, 1.04, 0.97, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <S.Card
        initial={{ y: 18, opacity: 0, filter: 'blur(6px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      >
        {title && (
          <S.Title
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.2 }}
          >
            {title}
          </S.Title>
        )}
        {children}
      </S.Card>
    </S.Container>
  )
}

export default AuthLayout
