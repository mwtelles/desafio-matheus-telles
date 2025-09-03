import React, { useState } from 'react'
import Modal from '../../../../components/Modal'
import * as S from '../../style'
import { useNotify } from '../../../../contexts/Notify'
import { submitBatch } from '../../../../services/batch'

type Props = {
  open: boolean
  onClose: () => void
  onSubmitted?: () => void
}

const BatchImportModal: React.FC<Props> = ({ open, onClose, onSubmitted }) => {
  const [text, setText] = useState('')
  const [isSubmitting, setSubmitting] = useState(false)
  const notify = useNotify()

  const onSubmit = async () => {
    try {
      setSubmitting(true)
      const payload = JSON.parse(text)
      await submitBatch(payload)
      notify.success('Lote enviado para processamento.', 'Pagáveis')
      onSubmitted?.()
      setText('')
      onClose()
    } catch {
      notify.error('JSON inválido ou erro ao enviar lote.', 'Importação')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Importar pagáveis em lote" width={720} footer={
      <>
        <S.Secondary onClick={onClose}>Cancelar</S.Secondary>
        <S.Button onClick={onSubmit} disabled={isSubmitting || !text.trim()}>
          {isSubmitting ? 'Enviando…' : 'Enviar'}
        </S.Button>
      </>
    }>
      <S.Form>
        <S.Label>JSON do lote
          <S.Textarea rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder='[{"payable":{"id":"...","value":123.45,"emissionDate":"2025-09-03T12:00:00Z"},"assignor":{"id":"..."}}]' />
        </S.Label>
      </S.Form>
    </Modal>
  )
}

export default BatchImportModal
