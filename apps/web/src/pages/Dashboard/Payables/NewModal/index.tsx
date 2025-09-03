import React, { useEffect, useMemo, useState } from 'react'
import Modal from '../../../../components/Modal'
import * as S from '../../style'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import AssignorCombo from '../../../../components/AssignorCombo'
import { useNotify } from '../../../../contexts/Notify'
import { createPayable, type Payable } from '../../../../services/payables'
import DateTimeField from '../../../../components/DateTimeField'
import UUIDBadge from '../../../../components/UUIDBadge'

const schema = z.object({
  value: z.number().positive('Valor deve ser maior que 0'),
  emissionDate: z.date(),
  assignorId: z.string().min(1, 'Selecione um cedente'),
})
type FormData = z.infer<typeof schema>

type Props = {
  open: boolean
  onClose: () => void
  onCreated?: (p: Payable) => void
}

const NewPayableModal: React.FC<Props> = ({ open, onClose, onCreated }) => {
  const notify = useNotify()
  const [generatedId, setGeneratedId] = useState<string>('')

  const gen = useMemo(
    () => () =>
      (globalThis.crypto?.randomUUID?.() as string | undefined) ??
      'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      }),
    []
  )

  useEffect(() => {
    if (open) setGeneratedId(gen())
  }, [open, gen])

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset, control } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { value: 0.01, emissionDate: new Date(), assignorId: '' },
  })

  const onSubmit = async (data: FormData) => {
    const created = await createPayable({
      id: generatedId,
      value: data.value,
      emissionDate: data.emissionDate.toISOString(),
      assignorId: data.assignorId,
    })
    notify.success('Pagável cadastrado com sucesso.', 'Pagáveis')
    onCreated?.(created)
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cadastrar pagável"
      width={620}
      footer={
        <>
          <S.Secondary onClick={onClose}>Cancelar</S.Secondary>
          <S.Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting ? 'Salvando…' : 'Cadastrar'}
          </S.Button>
        </>
      }
    >
      <S.Form>
        <UUIDBadge value={generatedId} onRegenerate={() => setGeneratedId(gen())} />
        <S.Label>
          Valor
          <S.Input type="number" step="0.01" {...register('value', { valueAsNumber: true })} />
          {errors.value && <S.Small>{errors.value.message}</S.Small>}
        </S.Label>
        <S.Label>
          Data de Emissão
          <DateTimeField
            value={watch('emissionDate')}
            onChange={(d) => setValue('emissionDate', d, { shouldValidate: true })}
          />
          {errors.emissionDate && <S.Small>{errors.emissionDate.message as any}</S.Small>}
        </S.Label>
        <S.Label>
          Cedente
          <AssignorCombo
            value={watch('assignorId')}
            onChange={(id) => setValue('assignorId', id, { shouldValidate: true })}
          />
          {errors.assignorId && <S.Small>{errors.assignorId.message}</S.Small>}
        </S.Label>
      </S.Form>
    </Modal>
  )
}

export default NewPayableModal
