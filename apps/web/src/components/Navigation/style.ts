import styled from 'styled-components'
import { Link } from '@tanstack/react-router'

export const Bar = styled.nav`
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
`

export const Pill = styled(Link)`
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  transition: border-color 120ms ease, background 120ms ease, color 120ms ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &[data-status='active'] {
    background: ${({ theme }) => theme.colors.primary};
    color: black;
  }
`
