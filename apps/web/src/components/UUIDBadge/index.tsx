import React, { useState } from 'react'
import * as S from './style'

type Props = {
  value: string
  onRegenerate?: () => void
}

const UUIDBadge: React.FC<Props> = ({ value, onRegenerate }) => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {}
  }

  return (
    <S.Wrap>
      <S.Tag>{value}</S.Tag>
      <S.Actions>
        <S.Action onClick={copy}>{copied ? 'Copiado' : 'Copiar'}</S.Action>
        {onRegenerate && <S.Action onClick={onRegenerate}>Gerar novo</S.Action>}
      </S.Actions>
    </S.Wrap>
  )
}

export default UUIDBadge
