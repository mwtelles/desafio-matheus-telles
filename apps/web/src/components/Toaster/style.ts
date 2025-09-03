import styled, { keyframes } from 'styled-components'
import { motion } from 'framer-motion'
import { X, Check, InfoOctagon } from "@untitledui/icons";

const colorFor = (theme: any, t: string) => {
  if (t === 'success') return theme.colors?.success ?? '#22c55e'
  if (t === 'error') return theme.colors?.danger ?? '#ef4444'
  if (t === 'warning') return theme.colors?.warning ?? '#f59e0b'
  return theme.colors?.primary ?? '#4f8ef7'
}

export const Wrapper = styled.div`
  position: fixed;
  inset: 16px 16px auto auto;
  z-index: 60;
  display: grid;
  gap: 10px;
  pointer-events: none;
`

export const Item = styled(motion.div)<{ $type: string }>`
  pointer-events: auto;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 10px;
  align-items: start;
  min-width: 260px;
  max-width: 380px;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 5px solid ${({ theme, $type }) => colorFor(theme, $type)};
  border-radius: ${({ theme }) => theme.radius.md};
  padding: 10px 10px 12px 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,.35);
`

export const Icon = styled.div<{ $type: string }>`
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  font-weight: 900;
  border-radius: 6px;
  color: ${({ theme, $type }) => colorFor(theme, $type)};
  margin-top: 2px;
`

export const Body = styled.div`
  display: grid;
  gap: 4px;
`

export const Title = styled.div`
  font-weight: 700;
`

export const Message = styled.div`
  color: ${({ theme }) => theme.colors.subtle};
  font-size: .95rem;
  line-height: 1.35;
`

export const Close = styled.button`
  background: transparent;
  border: 0;
  color: ${({ theme }) => theme.colors.subtle};
  font-size: 16px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  align-self: start;
`

const progress = keyframes`
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
`

export const Progress = styled.div<{ $type: string }>`
  grid-column: 1 / -1;
  height: 3px;
  background: ${({ theme, $type }) => colorFor(theme, $type)};
  transform-origin: left;
  animation-name: ${progress};
  animation-timing-function: linear;
`

export const CloseIcon = styled(X)`
`;

export const CheckIcon = styled(Check)`
`;

export const InfoIcon = styled(InfoOctagon)`
`;