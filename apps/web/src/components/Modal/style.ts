import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.45);
  display: grid;
  place-items: center;
  z-index: 60;
  padding: 20px;
`

export const Card = styled(motion.div)`
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: 0 20px 60px rgba(0,0,0,.5);
  max-width: 96vw;
  max-height: 90vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
`

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

export const Title = styled.h3`
  margin: 0;
  font-weight: 800;
`

export const Close = styled.button`
  border: 0;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.subtle};
`

export const Body = styled.div`
  padding: 16px;
  overflow: auto;
`

export const Footer = styled.div`
  padding: 12px 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`
