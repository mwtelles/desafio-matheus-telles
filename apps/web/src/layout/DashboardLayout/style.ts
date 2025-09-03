import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Page = styled(motion.div)`
  position: relative;
  min-height: 100dvh;
  background: ${({ theme }) => theme.colors.bg};
  overflow: hidden;
`

export const GlowA = styled(motion.div)`
  position: absolute;
  top: -140px;
  left: -120px;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(80px);
  opacity: 0.45;
  z-index: 0;
  background: radial-gradient(closest-side, rgba(79,142,247,0.55), rgba(79,142,247,0) 70%);
`

export const GlowB = styled(motion.div)`
  position: absolute;
  bottom: -160px;
  right: -120px;
  width: 620px;
  height: 620px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(100px);
  opacity: 0.38;
  z-index: 0;
  background: radial-gradient(closest-side, rgba(248,113,113,0.5), rgba(248,113,113,0) 70%);
`

export const Header = styled(motion.header)`
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(10px) saturate(130%);
  background: ${({ theme }) => theme.colors.card};
  box-shadow:
    0 1px 0 ${({ theme }) => theme.colors.border} inset,
    0 10px 30px rgba(0,0,0,0.15);
  &::after {
    content: '';
    position: absolute;
    inset: auto 0 0 0;
    height: 2px;
    background: linear-gradient(90deg, rgba(79,142,247,0.6), rgba(248,113,113,0.5) 60%, rgba(255,255,255,0));
    opacity: 0.6;
  }
`

export const HeaderInner = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr auto;
    grid-template-areas:
      "brand actions"
      "nav nav";
    row-gap: 10px;
  }
`

export const Brand = styled.div`
  grid-area: brand;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: .2px;

  span { font-size: 1rem; }
  em { font-style: normal; opacity: .8; font-weight: 600; }
  svg { width: 30px; height: 30px; }
`

export const BrandDivider = styled.span`
  width: 1px;
  height: 16px;
  background: ${({ theme }) => theme.colors.border};
  transform: translateY(1px);
  opacity: .7;
`

export const NavWrap = styled.nav`
  grid-area: nav;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  overflow: visible;
`


export const Actions = styled.div`
  grid-area: actions;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-self: end;
`

export const LogoutButton = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  color: inherit;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 200ms ease, background 200ms ease, border-color 200ms ease;
  box-shadow:
    0 1px 0 rgba(255,255,255,0.08) inset,
    0 6px 20px rgba(0,0,0,0.12);

  &:hover {
    transform: translateY(-1px);
    box-shadow:
      0 1px 0 rgba(255,255,255,0.1) inset,
      0 12px 28px rgba(0,0,0,0.18);
    border-color: rgba(79,142,247,0.5);
  }
  &:active { transform: translateY(0); }
`

export const Main = styled(motion.main)`
  position: relative;
  z-index: 1;
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px 16px 28px;

  @media (min-width: 1024px) {
    padding: 24px 16px 36px;
  }
`

export const PageHeader = styled.div`
  display: grid;
  gap: 2px;
  margin: 6px 0 12px 0;
`

export const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.28rem;
  font-weight: 800;
  letter-spacing: .2px;
`

export const PageSubtitle = styled.p`
  margin: 0;
  opacity: .8;
  font-size: .95rem;
`

export const Content = styled.div`
  display: block;
  margin-top: 8px;
`
