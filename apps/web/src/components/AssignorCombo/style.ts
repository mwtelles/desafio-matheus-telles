import styled from 'styled-components'

export const Control = styled.button`
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: transform 120ms ease, border-color 160ms ease, box-shadow 160ms ease;
  &:hover { transform: translateY(-1px); border-color: rgba(79,142,247,0.5); }
  &:disabled { opacity: .6; cursor: not-allowed; transform: none; }
  &:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(79,142,247,0.5); }
`

export const Value = styled.span`
  flex: 1;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
`

export const Placeholder = styled(Value)`
  opacity: .7;
  font-weight: 500;
`

export const Chevron = styled.svg`
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  opacity: .8;
`

export const Popover = styled.div`
  position: fixed;
  z-index: 1000;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  box-shadow:
    0 20px 60px rgba(0,0,0,0.35),
    0 0 0 1px rgba(255,255,255,0.03) inset;
  padding: 6px;
  max-height: 320px;
  overflow: hidden;
`

export const Search = styled.input`
  width: 100%;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.input};
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 6px;
`

export const List = styled.div`
  max-height: 260px;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
`

export const Option = styled.button.attrs({ type: 'button' })`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background 120ms ease, border-color 160ms ease;
  &[aria-selected='true'] {
    border-color: rgba(79,142,247,0.5);
    background: rgba(79,142,247,0.08);
  }
  &[data-active='true'] {
    background: rgba(79,142,247,0.06);
  }
  &:hover { background: rgba(79,142,247,0.08); }
`

export const OptionName = styled.span`
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 700;
`

export const OptionMeta = styled.span`
  opacity: .75;
  font-size: .9rem;
`

export const Empty = styled.div`
  padding: 12px;
  text-align: center;
  opacity: .8;
`
