import React from 'react'
import * as S from './style'

type Props = {
  value: Date | null | undefined
  onChange: (d: Date) => void
  min?: Date
  max?: Date
  stepSeconds?: number
  placeholder?: string
  disabled?: boolean
}

function toInputValue(d?: Date | null) {
  if (!d) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

function fromInputValue(v: string) {
  if (!v) return new Date()
  return new Date(v)
}

const DateTimeField: React.FC<Props> = ({ value, onChange, min, max, stepSeconds = 60, placeholder, disabled }) => {
  return (
    <S.Input
      type="datetime-local"
      value={toInputValue(value ?? null)}
      onChange={(e) => onChange(fromInputValue(e.target.value))}
      min={min ? toInputValue(min) : undefined}
      max={max ? toInputValue(max) : undefined}
      step={stepSeconds}
      placeholder={placeholder}
      disabled={disabled}
    />
  )
}

export default DateTimeField
