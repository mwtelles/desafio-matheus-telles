import React, { useEffect, useMemo, useState } from 'react'
import * as S from './style'
import { listAssignors, type Assignor } from '../../services/assignors'

type Props = {
  value?: string
  onChange?: (id: string) => void
  disabled?: boolean
  placeholder?: string
}

const AssignorCombo: React.FC<Props> = ({ value, onChange, disabled, placeholder }) => {
  const [options, setOptions] = useState<Assignor[]>([])
  const [loading, setLoading] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const data = await listAssignors()
        if (active) setOptions(data)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return options
    return options.filter(o =>
      o.name.toLowerCase().includes(t) ||
      o.document.toLowerCase().includes(t) ||
      o.email.toLowerCase().includes(t) ||
      o.id.toLowerCase().includes(t)
    )
  }, [options, q])

  return (
    <S.Combo>
      <S.Search
        placeholder={placeholder ?? 'Buscar cedente por nome, doc, email...'}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        disabled={disabled || loading}
      />
      <S.Select value={value} onChange={(e) => onChange?.(e.target.value)} disabled={disabled || loading}>
        <option value="" disabled>{loading ? 'Carregando...' : 'Selecione um cedente'}</option>
        {filtered.map(a => (
          <option key={a.id} value={a.id}>{a.name} • {a.document}</option>
        ))}
      </S.Select>
    </S.Combo>
  )
}

export default AssignorCombo
