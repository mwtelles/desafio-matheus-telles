import React, { useEffect, useMemo, useState } from 'react'
import * as S from './style'
import { listPayables, getPayable, updatePayable, deletePayable, type PayableListItem } from '../../services/payables'
import Modal from '../../components/Modal'
import { useNotify } from '../../contexts/Notify'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import AssignorCombo from '../../components/AssignorCombo'
import { Link, useNavigate } from '@tanstack/react-router'

const editSchema = z.object({
  value: z.number().positive('Valor deve ser maior que 0'),
  emissionDate: z.date(),
  assignorId: z.string().min(1, 'Selecione um cedente'),
})
type EditData = z.infer<typeof editSchema>

const DashboardPage: React.FC = () => {
  const [items, setItems] = useState<PayableListItem[]>([])
  const [loading, setLoading] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<any | null>(null)
  const [editMode, setEditMode] = useState(false)
  const notify = useNotify()
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      const data = await listPayables()
      setItems(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  useEffect(() => {
    if (!openId) return
    let active = true
    ;(async () => {
      setDetailLoading(true)
      try {
        const d = await getPayable(openId)
        if (!active) return
        setDetail(d)
      } finally {
        if (active) setDetailLoading(false)
      }
    })()
    return () => { active = false }
  }, [openId])

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<EditData>({ resolver: zodResolver(editSchema) })

  useEffect(() => {
    if (!detail) return
    reset({
      value: detail.value,
      emissionDate: new Date(detail.emissionDate),
      assignorId: detail.assignor?.id ?? '',
    })
  }, [detail, reset])

  const onSave = async (data: EditData) => {
    if (!openId) return
    await updatePayable(openId, { value: data.value, emissionDate: data.emissionDate.toISOString(), assignorId: data.assignorId })
    notify.success('Pagável atualizado.', 'Pagáveis')
    setEditMode(false)
    await load()
    const d = await getPayable(openId)
    setDetail(d)
  }

  const onDelete = async () => {
    if (!openId) return
    const ok = window.confirm('Deseja realmente excluir este pagável?')
    if (!ok) return
    await deletePayable(openId)
    notify.success('Pagável excluído.', 'Pagáveis')
    setOpenId(null)
    await load()
  }

  const rows = useMemo(() => items, [items])

  return (
    <S.Wrapper>
      <S.Header>
        <S.Title>Pagáveis</S.Title>
        <S.Actions>
          <Link to="/dashboard/payables/new"><S.Button>Cadastro individual</S.Button></Link>
          <Link to="/dashboard/payables/batch"><S.Secondary>Importar em massa</S.Secondary></Link>
        </S.Actions>
      </S.Header>

      <S.Table>
        <thead>
          <tr><th>ID</th><th>Valor</th><th>Emissão</th><th></th></tr>
        </thead>
        <tbody>
          {rows.map((it) => (
            <tr key={it.id}>
              <td>{it.id}</td>
              <td>{it.value.toLocaleString(undefined, { style: 'currency', currency: 'BRL' })}</td>
              <td>{new Date(it.emissionDate).toLocaleString()}</td>
              <td><S.LinkLike onClick={() => setOpenId(it.id)}>Ver detalhes</S.LinkLike></td>
            </tr>
          ))}
          {!loading && rows.length === 0 && (
            <tr><td colSpan={4}><S.Empty>Nenhum pagável encontrado.</S.Empty></td></tr>
          )}
        </tbody>
      </S.Table>

      <Modal
        open={Boolean(openId)}
        onClose={() => { setOpenId(null); setEditMode(false) }}
        title={editMode ? 'Editar pagável' : 'Detalhes do pagável'}
        width={620}
        footer={
          editMode ? (
            <>
              <S.Secondary onClick={() => setEditMode(false)}>Cancelar</S.Secondary>
              <S.Button onClick={handleSubmit(onSave)} disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : 'Salvar'}</S.Button>
            </>
          ) : (
            <>
              <S.Danger onClick={onDelete}>Excluir</S.Danger>
              <S.Button onClick={() => setEditMode(true)}>Editar</S.Button>
            </>
          )
        }
      >
        {detailLoading || !detail ? (
          <S.Loading>Carregando…</S.Loading>
        ) : editMode ? (
          <S.Form>
            <S.Label>Valor<S.Input type="number" step="0.01" {...register('value', { valueAsNumber: true })} />{errors.value && <S.Small>{errors.value.message}</S.Small>}</S.Label>
            <S.Label>Data de Emissão<S.Input type="datetime-local" onChange={(e) => setValue('emissionDate', new Date(e.target.value), { shouldValidate: true })} />{errors.emissionDate && <S.Small>{errors.emissionDate.message as any}</S.Small>}</S.Label>
            <S.Label>Cedente<AssignorCombo value={watch('assignorId')} onChange={(id) => setValue('assignorId', id, { shouldValidate: true })} />{errors.assignorId && <S.Small>{errors.assignorId.message}</S.Small>}</S.Label>
          </S.Form>
        ) : (
          <S.DetailGrid>
            <S.Row><S.K>ID</S.K><S.V>{detail.id}</S.V></S.Row>
            <S.Row><S.K>Valor</S.K><S.V>{detail.value.toLocaleString(undefined, { style: 'currency', currency: 'BRL' })}</S.V></S.Row>
            <S.Row><S.K>Emissão</S.K><S.V>{new Date(detail.emissionDate).toLocaleString()}</S.V></S.Row>
            {detail.assignor?.id && (
              <>
                <S.Row><S.K>Cedente ID</S.K><S.V>{detail.assignor.id}</S.V></S.Row>
                {detail.assignor.name && <S.Row><S.K>Cedente</S.K><S.V>{detail.assignor.name}</S.V></S.Row>}
              </>
            )}
            <S.SmallMuted>Para mais ações avançadas, acesse as páginas dedicadas.</S.SmallMuted>
          </S.DetailGrid>
        )}
      </Modal>
    </S.Wrapper>
  )
}

export default DashboardPage
