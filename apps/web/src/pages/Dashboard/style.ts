import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Wrapper = styled(motion.div)`
  display: grid;
  gap: 16px;
`

export const Header = styled(motion.div)`
  display: flex;
  justify-content: space-between;
  align-items: center;
`

export const Title = styled.h2`
  margin: 0;
  font-weight: 800;
`

export const Actions = styled.div`
  display: flex;
  gap: 8px;
`

export const Button = styled.button`
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.primary};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  color: black;
  font-weight: 700;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 200ms ease, border-color 160ms ease;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  &:hover { transform: translateY(-1px); }
  &:active { transform: translateY(0); }
`

export const Secondary = styled(Button)`
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  border-color: ${({ theme }) => theme.colors.border};
`

export const Danger = styled(Button)`
  background: ${({ theme }) => theme.colors.danger};
  border-color: ${({ theme }) => theme.colors.danger};
  color: white;
`

export const LinkLike = styled.button`
  background: transparent;
  border: 0;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  padding: 0;
  font-weight: 700;
`

export const Empty = styled.div`
  color: ${({ theme }) => theme.colors.subtle};
  padding: 10px 0;
`

export const Loading = styled.div`
  color: ${({ theme }) => theme.colors.subtle};
`

export const Form = styled.form`
  display: grid;
  gap: 12px;
`

export const Label = styled.label`
  display: grid;
  gap: 6px;
`

export const Input = styled.input`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
`

export const Textarea = styled.textarea`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
`

export const Small = styled.small`
  color: ${({ theme }) => theme.colors.danger};
`

export const DetailGrid = styled.div`
  display: grid;
  gap: 10px;
`

export const Row = styled.div`
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

export const K = styled.div`
  color: ${({ theme }) => theme.colors.subtle};
  font-weight: 600;
`

export const V = styled.div``

export const SmallMuted = styled.div`
  color: ${({ theme }) => theme.colors.subtle};
  font-size: .9rem;
`

export const Toolbar = styled(motion.div)`
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 10px;
  align-items: center;
  padding: 8px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
`

export const SearchInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
`

export const Spacer = styled.div`
  width: 1px;
  height: 100%;
  background: ${({ theme }) => theme.colors.border};
  opacity: .8;
  border-radius: 1px;
  @media (max-width: 640px) { display: none; }
`

export const TableMotion = styled(motion.div)`
  display: contents;
`
