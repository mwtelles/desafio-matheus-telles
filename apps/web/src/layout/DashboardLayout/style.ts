import styled from 'styled-components'

export const Header = styled.header`
  position: sticky;
  top: 0;
  background: ${({ theme }) => theme.colors.card};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding: 10px 16px;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
`

export const Title = styled.h1`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
`

export const Main = styled.main`
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px;
`
