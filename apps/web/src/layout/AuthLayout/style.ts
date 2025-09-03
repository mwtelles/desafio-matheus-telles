import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Container = styled(motion.div)`
  position: relative;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.bg};
`

export const Card = styled(motion.div)`
  width: 100%;
  max-width: 420px;
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 22px;
  display: grid;
  gap: 14px;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.02) inset;
  backdrop-filter: blur(10px) saturate(120%);
`

export const Title = styled(motion.h2)`
  margin: 0 0 4px 0;
  font-weight: 700;
  letter-spacing: 0.2px;
`

export const GlowA = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(70px);
  opacity: 0.55;
  background:
    radial-gradient(closest-side, rgba(79, 142, 247, 0.55), rgba(79, 142, 247, 0) 70%);
`

export const GlowB = styled(motion.div)`
  position: absolute;
  bottom: -80px;
  right: -40px;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(90px);
  opacity: 0.45;
  background:
    radial-gradient(closest-side, rgba(248, 113, 113, 0.45), rgba(248, 113, 113, 0) 70%);
`
