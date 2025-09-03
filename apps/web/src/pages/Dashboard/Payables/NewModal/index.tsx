import React from 'react'
import Modal from '../../../../components/Modal'
import * as S from '../../style'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import AssignorCombo from '../../../../components/AssignorCombo'
import { useNotify } from '../../../../contexts/Notify'
import { useNavigate } from '@tanstack/react-router'
import { createPayable } from '../../../../services/payables'

const schema = z.object({
  id: z.uuid('ID inválido'),
  value: z.number().min(0.01, 'Valor deve ser maior que 0'),
  emissionDate: z.date(),
  assignorId: z.string().min(1, 'Selecione um cedente'),
})
type FormData = z.infer<typeof schema>

const NewPayableModal: React.FC = () => {
  const notify = useNotify()
  const navigate = useNavigate()
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { id: '', value: 0.01, emissionDate: new Date(), assignorId: '' },
  })

  const onClose = () => navigate({ to: '/dashboard', replace: true })
  const onSubmit = async (data: FormData) => {
    const created = await createPayable({
      id: data.id,
      value: data.value,
      emissionDate: data.emissionDate.toISOString(),
      assignorId: data.assignorId,
    })
    notify.success('Pagável cadastrado com sucesso.', 'Pagáveis')
    onClose()
    navigate({ to: '/dashboard', replace: true })
  }

  return (
    <Modal open onClose={onClose} title="Cadastrar pagável" width={620} footer={
      <>
        <S.Secondary onClick={onClose}>Cancelar</S.Secondary>
        <S.Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : 'Cadastrar'}</S.Button>
      </>
    }>
      <S.Form>
        <S.Label>ID<S.Input {...register('id')} placeholder="uuid v4" />{errors.id && <S.Small>{errors.id.message}</S.Small>}</S.Label>
        <S.Label>Valor<S.Input type="number" step="0.01" {...register('value', { valueAsNumber: true })} />{errors.value && <S.Small>{errors.value.message}</S.Small>}</S.Label>
        <S.Label>Data de Emissão<S.Input type="datetime-local" onChange={(e) => setValue('emissionDate', new Date(e.target.value), { shouldValidate: true })} />{errors.emissionDate && <S.Small>{errors.emissionDate.message as any}</S.Small>}</S.Label>
        <S.Label>Cedente<AssignorCombo value={watch('assignorId')} onChange={(id) => setValue('assignorId', id, { shouldValidate: true })} />{errors.assignorId && <S.Small>{errors.assignorId.message}</S.Small>}</S.Label>
      </S.Form>
    </Modal>
  )
}

export default NewPayableModal
