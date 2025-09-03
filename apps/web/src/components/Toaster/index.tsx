import React, { ReactElement } from 'react'
import * as S from './style'
import { AnimatePresence } from 'framer-motion'
import { useNotify } from '../../contexts/Notify'

const ICONS: Record<string, ReactElement> = {
  success: <S.CheckIcon />,
  error: <S.CloseIcon />,
  info: <S.InfoIcon />,
  warning: <S.InfoIcon />,
}

const Toaster: React.FC = () => {
  const { notices, remove } = useNotify()
  return (
    <S.Wrapper>
      <AnimatePresence initial={false}>
        {notices.map((n) => (
          <S.Item
            key={n.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            $type={n.type}
            onMouseDown={() => remove(n.id)}
          >
            <S.Icon aria-hidden $type={n.type}>{ICONS[n.type] ?? '•'}</S.Icon>
            <S.Body>
              {n.title && <S.Title>{n.title}</S.Title>}
              {n.message && <S.Message>{n.message}</S.Message>}
              {!n.title && !n.message && <S.Message>Notificação</S.Message>}
            </S.Body>
            <S.Close
              aria-label="Fechar"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                remove(n.id);
              }}
            >
              <S.CloseIcon />
            </S.Close>
            {n.duration && n.duration > 0 && <S.Progress style={{ animationDuration: `${n.duration}ms` }} $type={n.type} />}
          </S.Item>
        ))}
      </AnimatePresence>
    </S.Wrapper>
  )
}

export default Toaster
