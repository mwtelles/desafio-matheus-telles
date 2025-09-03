import React from 'react'
import Modal from '../../../../../components/Modal'
import * as S from '../../style'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createAssignor, type Assignor } from '../../../../../services/assignors'
import { useNotify } from '../../../../../contexts/Notify'

const schema = z.object({
  id: z.string().uuid('ID inválido'),
  document: z.string().min(1, 'Documento obrigatório').max(30),
  email: z.string().email('Email inválido').max(140),
  phone: z.string().min(1, 'Telefone obrigatório').max(20),
  name: z.string().min(1, 'Nome obrigatório').max(140),
})
type FormData = z.infer<typeof schema>

type Props = {
  open: boolean
  onClose: () => void
  onCreated?: (a: Assignor) => void
}

const NewAssignorModal: React.FC<Props> = ({ open, onClose, onCreated }) => {
  const notify = useNotify()
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    const created = await createAssignor(data)
    notify.success('Cedente cadastrado.', 'Cedentes')
    onCreated?.(created)
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo cedente" width={620} footer={
      <>
        <S.Secondary onClick={onClose}>Cancelar</S.Secondary>
        <S.Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : 'Cadastrar'}
        </S.Button>
      </>
    }>
      <S.Form>
        <S.Label>ID<S.Input {...register('id')} placeholder="uuid v4" />{errors.id && <S.Small>{errors.id.message}</S.Small>}</S.Label>
        <S.Label>Documento<S.Input {...register('document')} />{errors.document && <S.Small>{errors.document.message}</S.Small>}</S.Label>
        <S.Label>Email<S.Input type="email" {...register('email')} />{errors.email && <S.Small>{errors.email.message}</S.Small>}</S.Label>
        <S.Label>Telefone<S.Input {...register('phone')} />{errors.phone && <S.Small>{errors.phone.message}</S.Small>}</S.Label>
        <S.Label>Nome<S.Input {...register('name')} />{errors.name && <S.Small>{errors.name.message}</S.Small>}</S.Label>
      </S.Form>
    </Modal>
  )
}

export default NewAssignorModal
