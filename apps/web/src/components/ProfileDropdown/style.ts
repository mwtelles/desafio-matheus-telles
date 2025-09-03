import styled from 'styled-components'

export const Root = styled.div`
  position: relative;
`

export const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px 6px 6px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  color: inherit;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 200ms ease, border-color 160ms ease;
  box-shadow:
    0 1px 0 rgba(255,255,255,0.08) inset,
    0 8px 20px rgba(0,0,0,0.12);

  &:hover {
    transform: translateY(-1px);
    border-color: rgba(79,142,247,0.5);
  }
  &:active { transform: translateY(0); }
  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(79,142,247,0.5);
  }
`

export const TriggerText = styled.span`
  display: none;
  text-align: left;
  line-height: 1.1;
  strong { font-weight: 700; font-size: .95rem; }
  span { font-size: .8rem; opacity: .75; }
  @media (min-width: 840px) { display: grid; }
`

export const AvatarImg = styled.img`
  width: 28px; height: 28px;
  border-radius: 999px;
  object-fit: cover;
  display: block;
`

export const AvatarFallback = styled.span`
  width: 28px; height: 28px;
  border-radius: 999px;
  display: grid; place-items: center;
  font-size: .8rem; font-weight: 800;
  background: linear-gradient(135deg, rgba(79,142,247,1), rgba(248,113,113,0.9));
  color: white;
  box-shadow: 0 0 0 2px rgba(255,255,255,0.08);
`

export const Chevron = styled.svg`
  width: 18px; height: 18px;
  fill: none; stroke: currentColor; stroke-width: 2;
  opacity: .8;
  transition: transform 160ms ease;
  ${Trigger}[aria-expanded="true"] & { transform: rotate(180deg); }
`

export const Menu = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 220px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.card};
  box-shadow:
    0 20px 60px rgba(0,0,0,0.35),
    0 0 0 1px rgba(255,255,255,0.03) inset;
  padding: 6px;
  z-index: 30;
  backdrop-filter: blur(10px) saturate(120%);
`

export const MenuItem = styled.button`
  width: 100%;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  font-weight: 600;
  color: inherit;
  transition: background 140ms ease, color 140ms ease;

  &:hover { background: rgba(79,142,247,0.08); }
  &:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(79,142,247,0.5); }

  &[data-danger]{
    color: #b91c1c;
    &:hover { background: rgba(185,28,28,0.08); }
  }
`

export const Divider = styled.div`
  height: 1px;
  background: ${({ theme }) => theme.colors.border};
  margin: 6px;
  opacity: .8;
`
