import { ChevronRight } from '@untitledui/icons';
import styled, { keyframes } from 'styled-components'

export const Card = styled.section`
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow:
    0 20px 60px rgba(0,0,0,0.25),
    0 0 0 1px rgba(255,255,255,0.02) inset;
  overflow: hidden;
`

export const Viewport = styled.div`
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  max-width: 100%;
  mask-image: linear-gradient(to right, transparent 0, black 14px, black calc(100% - 14px), transparent 100%);
  &::-webkit-scrollbar { height: 10px; }
  &::-webkit-scrollbar-thumb { background: ${({ theme }) => theme.colors.border}; border-radius: 999px; }
`

export const Table = styled.table<{ $sticky: boolean; $zebra: boolean; $density: number }>`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: .95rem;
  thead th {
    position: ${({ $sticky }) => ($sticky ? 'sticky' : 'static')};
    top: 0;
    z-index: 1;
    background: ${({ theme }) => theme.colors.card};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
  th, td {
    padding: ${({ $density }) => $density}px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    vertical-align: middle;
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  tbody tr[data-clickable='true'] {
    cursor: pointer;
  }
  tbody tr:hover {
    background: rgba(79,142,247,0.06);
  }
  th[data-align='center'], td[data-align='center'] { text-align: center; }
  th[data-align='right'], td[data-align='right'] { text-align: right; }
  tbody tr:nth-child(even) {
    background: ${({ $zebra }) => ($zebra ? 'rgba(255,255,255,0.02)' : 'transparent')};
  }
`

export const Th = styled.th`
  font-weight: 700;
  color: inherit;
  white-space: nowrap;
`

export const StaticHeader = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`

export const SortButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  appearance: none;
  background: transparent;
  border: 0;
  color: inherit;
  font: inherit;
  cursor: pointer;
  padding: 0;
  &[data-active='true'] span {
    text-decoration-thickness: 2px;
    text-underline-offset: 3px;
    text-decoration: underline;
  }
  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(79,142,247,0.5);
    border-radius: 6px;
  }
`

export const SortIcon = styled.svg`
  width: 16px; height: 16px;
  stroke: currentColor; stroke-width: 2; fill: none;
  opacity: .7;
  transition: transform 160ms ease, opacity 160ms ease;
  &[data-dir='asc'] { transform: rotate(180deg); opacity: 1; }
  &[data-dir='desc'] { transform: rotate(0deg); opacity: 1; }
`

export const Tr = styled.tr``

export const Td = styled.td`
  max-width: 420px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
`

const shimmer = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: calc(200px + 100%) 0; }
`

export const SkeletonRow = styled.tr``

export const Skeleton = styled.span<{ $w: number }>`
  display: inline-block;
  height: 12px;
  width: ${({ $w }) => `${$w}%`};
  border-radius: 6px;
  background: linear-gradient(90deg, rgba(0,0,0,0.08), rgba(255,255,255,0.08), rgba(0,0,0,0.08));
  background-size: 200px 100%;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`

export const EmptyTd = styled.td`
  padding: 24px 16px;
  text-align: center;
`

export const EmptyState = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  background: rgba(0,0,0,0.02);
  strong { font-weight: 800; display: block; }
  span { opacity: .8; font-size: .9rem; }
`

export const EmptyDot = styled.span`
  width: 10px; height: 10px; border-radius: 999px;
  background: linear-gradient(135deg, rgba(79,142,247,1), rgba(248,113,113,0.9));
  box-shadow: 0 0 0 2px rgba(255,255,255,0.1);
`

export const Footer = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
`

export const RowsPerPage = styled.div`
  label {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
  }
  select {
    appearance: none;
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.card};
    color: inherit;
    cursor: pointer;
  }
`

export const Pagination = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
`

export const PageBtn = styled.button`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-content: center;
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 120ms ease, border-color 160ms ease, box-shadow 160ms ease;
  &:disabled {
    opacity: .5;
    cursor: not-allowed;
  }
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    border-color: rgba(79,142,247,0.5);
  }
`

export const PageInfo = styled.span`
  font-size: .92rem;
  opacity: .9;
`
export const ChevronIcon = styled(ChevronRight)<{ $rotate?: boolean}>`
    transform: ${( { $rotate }) => ($rotate ? 'rotate(180deg)' : 'rotate(0)')};
`;