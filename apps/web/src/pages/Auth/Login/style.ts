import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Stack = styled(motion.div)`
  display: grid;
  gap: 16px;
`

export const Header = styled(motion.div)`
  display: grid;
  gap: 8px;
  text-align: center;
  justify-items: center;
`

export const Badge = styled.span`
  align-self: center;
  font-size: 12px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  padding: 6px 10px;
  border-radius: 999px;
  width: fit-content;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  opacity: 0.9;
`

export const Title = styled.h2`
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: 0.2px;
`

export const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.subtle};
  font-size: 0.95rem;
`

export const Form = styled(motion.form)`
  display: grid;
  gap: 12px;
`

export const Label = styled.label`
  display: grid;
  gap: 6px;
  font-size: 0.95rem;
`

export const Input = styled.input`
  padding: 12px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 120ms ease, box-shadow 120ms ease;
  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 4px rgba(79, 142, 247, 0.15);
  }
`

export const Button = styled.button`
  padding: 12px 14px;
  width: 100%;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.primary};
  color: black;
  font-weight: 700;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  transition: transform 80ms ease, filter 120ms ease, opacity 120ms ease;
  &:hover { transform: translateY(-1px); filter: brightness(1.05); }
  &:active { transform: translateY(0); }
  &:disabled { opacity: .6; cursor: not-allowed; }
`

export const Actions = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 4px;
`

export const Small = styled.small`
  color: ${({ theme }) => theme.colors.danger};
`

export const Divider = styled.hr`
  height: 1px;
  width: 100%;
  border: 0;
  background: ${({ theme }) => theme.colors.border};
  margin: 2px 0 0 0;
  opacity: 0.6;
`

export const Muted = styled(motion.p)`
  margin: 0;
  text-align: center;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.subtle};
`
