import styled from 'styled-components'
import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'

export const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  width: 100%;
`

export const Leading = styled.div`
  justify-self: start;
`

export const Center = styled.div`
  justify-self: center;
  min-width: 0;
`

export const Trailing = styled.div`
  justify-self: end;
  display: flex;
  align-items: center;
`

export const Bar = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 6px;
  border-radius: 999px;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  mask-image: linear-gradient(to right, transparent 0, black 12px, black calc(100% - 12px), transparent 100%);
  &::-webkit-scrollbar { display: none; }

  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
`

export const Pill = styled(Link)`
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-bottom: 1px solid transparent;
  white-space: nowrap;
  font-weight: 600;
  line-height: 1;
  color: inherit;
  transition: transform 120ms ease, border-color 160ms ease, background 160ms ease, color 160ms ease;
  isolation: isolate;
  outline: none;

  &:hover { transform: translateY(-1px); }
  &:active { transform: translateY(0); }

  &[data-status='idle'] {
    background: transparent;
    opacity: .95;

    &:hover {
      border-color: rgba(79,142,247,0.55);
      opacity: 1;
    }
  }

  &[data-status='active'] {
    color: ${({ theme }) => theme.colors.primary};
    background: transparent;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(79,142,247,0.5);
  }
`

export const ActiveBg = styled(motion.span)`
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: inherit;
  transition: background 160ms ease;
`
