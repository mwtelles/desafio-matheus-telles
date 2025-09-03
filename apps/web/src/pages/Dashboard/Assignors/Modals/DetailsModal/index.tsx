import React, { useEffect } from 'react'
import Modal from '../../../../../components/Modal'
import * as S from '../../style'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { getAssignor, updateAssignor, deleteAssignor, type Assignor } from '../../../../../services/assignors'
import { useNotify } from '../../../../../contexts/Notify'

const schema = z.object({
  document: z.string().min(1, 'Documento obrigatório').max(30),
  email: z.string().email('Email inválido').max(140),
  phone: z.string().min(1, 'Telefone obrigatório').max(20),
  name: z.string().min(1, 'Nome obrigatório').max(140),
})
type FormData = z.infer<typeof schema>

type Props = {
  id: string | null
  onClose: () => void
  onUpdated?: (a: Assignor) => void
  onDeleted?: (id: string) => void
}

const DetailsAssignorModal: React.FC<Props> = ({ id, onClose, onUpdated, onDeleted }) => {
  const notify = useNotify()
  const open = Boolean(id)
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (!id) return
    let active = true
    ;(async () => {
      const data = await getAssignor(id)
      if (!active) return
      reset({ document: data.document, email: data.email, phone: data.phone, name: data.name })
    })()
    return () => { active = false }
  }, [id, reset])

  const onSave = async (data: FormData) => {
    if (!id) return
    const updated = await updateAssignor(id, data)
    notify.success('Cedente atualizado.', 'Cedentes')
    onUpdated?.(updated)
    onClose()
  }

  const onDelete = async () => {
    if (!id) return
    const ok = window.confirm('Deseja realmente excluir este cedente?')
    if (!ok) return
    await deleteAssignor(id)
    notify.success('Cedente excluído.', 'Cedentes')
    onDeleted?.(id)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detalhes do cedente"
      width={620}
      footer={
        <>
          <S.Danger onClick={onDelete}>Excluir</S.Danger>
          <S.Button onClick={handleSubmit(onSave)} disabled={isSubmitting}>
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </S.Button>
        </>
      }
    >
      {!id ? (
        <S.Loading>Carregando…</S.Loading>
      ) : (
        <S.Form>
          <S.Label>Documento<S.Input {...register('document')} />{errors.document && <S.Small>{errors.document.message}</S.Small>}</S.Label>
          <S.Label>Email<S.Input type="email" {...register('email')} />{errors.email && <S.Small>{errors.email.message}</S.Small>}</S.Label>
          <S.Label>Telefone<S.Input {...register('phone')} />{errors.phone && <S.Small>{errors.phone.message}</S.Small>}</S.Label>
          <S.Label>Nome<S.Input {...register('name')} />{errors.name && <S.Small>{errors.name.message}</S.Small>}</S.Label>
        </S.Form>
      )}
    </Modal>
  )
}

export default DetailsAssignorModal
