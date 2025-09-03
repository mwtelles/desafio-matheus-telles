import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Wrapper = styled(motion.div)`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.primary};
`

export const Svg = styled(motion.svg)`
  display: block;
`

export const StrokePath = styled(motion.path)`
  fill: none;
  stroke: currentColor;
  stroke-width: 70;
  stroke-linecap: round;
  stroke-linejoin: round;
`

export const FillPath = styled(motion.path)`
  fill: ${({ theme }) => theme.colors.text};
  opacity: 0.9;
`
