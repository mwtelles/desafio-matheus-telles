import React, { useEffect, useMemo, useState } from 'react'
import * as S from './style'
import { listPayables, getPayable, updatePayable, deletePayable, type PayableListItem } from '../../services/payables'
import Modal from '../../components/Modal'
import { useNotify } from '../../contexts/Notify'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import AssignorCombo from '../../components/AssignorCombo'
import NewPayableModal from './Payables/NewModal'
import BatchImportModal from './Payables/BatchModal'
import Table, { type Column } from '../../components/Table'
import DetailsAssignorModal from './Assignors/Modals/DetailsModal'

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
  const [openNew, setOpenNew] = useState(false)
  const [openBatch, setOpenBatch] = useState(false)
  const [q, setQ] = useState('')
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable')
  const [openAssignorId, setOpenAssignorId] = useState<string | null>(null)
  const notify = useNotify()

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

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } =
    useForm<EditData>({ resolver: zodResolver(editSchema) })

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
    await updatePayable(openId, {
      value: data.value,
      emissionDate: data.emissionDate.toISOString(),
      assignorId: data.assignorId,
    })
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

  const columns: Column<PayableListItem>[] = useMemo(() => [
    { key: 'id', header: 'ID', width: '110px', align: 'center', sortable: true },
    {
      key: 'value',
      header: 'Valor',
      align: 'right',
      sortable: true,
      accessor: (r) => r.value,
      render: (r) => r.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    },
    {
      key: 'emissionDate',
      header: 'Emissão',
      sortable: true,
      accessor: (r) => new Date(r.emissionDate),
      render: (r) => new Date(r.emissionDate).toLocaleString(),
    },
    {
      key: 'actions',
      header: '',
      width: '140px',
      render: (r) => (
        <S.LinkLike
          onClick={(e) => {
            e.stopPropagation()
            setOpenId(r.id)
          }}
        >
          Ver detalhes
        </S.LinkLike>
      ),
    },
  ], [])

  const filteredRows = useMemo(() => {
    if (!q.trim()) return items
    const t = q.trim().toLowerCase()
    return items.filter(it => {
      const idStr = String((it as any).id ?? '').toLowerCase()
      const dateStr = new Date((it as any).emissionDate).toLocaleString().toLowerCase()
      const valueStr = String((it as any).value ?? '').toLowerCase()
      return idStr.includes(t) || dateStr.includes(t) || valueStr.includes(t)
    })
  }, [items, q])

  return (
    <S.Wrapper
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <S.Header
        initial={{ y: 6, opacity: 0, filter: 'blur(4px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <S.Title>Pagáveis</S.Title>
        <S.Actions>
          <S.Button onClick={() => setOpenNew(true)}>Cadastro individual</S.Button>
          <S.Secondary onClick={() => setOpenBatch(true)}>Importar em massa</S.Secondary>
        </S.Actions>
      </S.Header>

      <S.Toolbar
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.05 }}
      >
        <S.SearchInput
          type="text"
          placeholder="Buscar por ID, data ou valor"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </S.Toolbar>

      <S.TableMotion
        initial={{ y: 10, opacity: 0, filter: 'blur(6px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 180, damping: 18, delay: 0.08 }}
      >
        <Table<PayableListItem>
          columns={columns}
          data={filteredRows}
          isLoading={loading}
          stickyHeader
          zebra
          density={density}
          initialSort={{ key: 'emissionDate', direction: 'desc' }}
          pageSize={10}
          pageSizeOptions={[5, 10, 20, 50]}
          getRowId={(r) => (r as any).id}
          onRowClick={(row) => setOpenId((row as any).id)}
          emptyMessage="Nenhum pagável encontrado."
        />
      </S.TableMotion>

      <Modal
        open={Boolean(openId)}
        onClose={() => { setOpenId(null); setEditMode(false) }}
        title={editMode ? 'Editar pagável' : 'Detalhes do pagável'}
        width={620}
        footer={
          editMode ? (
            <>
              <S.Secondary onClick={() => setEditMode(false)}>Cancelar</S.Secondary>
              <S.Button onClick={handleSubmit(onSave)} disabled={isSubmitting}>
                {isSubmitting ? 'Salvando…' : 'Salvar'}
              </S.Button>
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
            <S.Label>
              Valor
              <S.Input type="number" step="0.01" {...register('value', { valueAsNumber: true })} />
              {errors.value && <S.Small>{errors.value.message}</S.Small>}
            </S.Label>
            <S.Label>
              Data de Emissão
              <S.Input
                type="datetime-local"
                onChange={(e) => setValue('emissionDate', new Date(e.target.value), { shouldValidate: true })}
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
        ) : (
          <S.DetailGrid>
            <S.Row>
              <S.K>ID</S.K>
              <S.V>{detail.id}</S.V>
            </S.Row>
            <S.Row>
              <S.K>Valor</S.K>
              <S.V>{detail.value.toLocaleString(undefined, { style: 'currency', currency: 'BRL' })}</S.V>
            </S.Row>
            <S.Row>
              <S.K>Emissão</S.K>
              <S.V>{new Date(detail.emissionDate).toLocaleString()}</S.V>
            </S.Row>
            {detail.assignor?.id && (
              <>
                <S.Row>
                  <S.K>Cedente ID</S.K>
                  <S.V>
                    <S.LinkLike onClick={() => { setOpenAssignorId(detail.assignor.id); setOpenId(null) }}>
                      {detail.assignor.id}
                    </S.LinkLike>
                  </S.V>
                </S.Row>
                {detail.assignor.name && (
                  <S.Row>
                    <S.K>Cedente</S.K>
                    <S.V>
                      <S.LinkLike onClick={() => { setOpenAssignorId(detail.assignor.id); setOpenId(null) }}>
                        {detail.assignor.name}
                      </S.LinkLike>
                    </S.V>
                  </S.Row>
                )}
              </>
            )}
            <S.SmallMuted>Para mais ações avançadas, acesse as páginas dedicadas.</S.SmallMuted>
          </S.DetailGrid>
        )}
      </Modal>

      <DetailsAssignorModal
        id={openAssignorId}
        onClose={() => setOpenAssignorId(null)}
        onUpdated={() => { void load() }}
        onDeleted={() => { void load() }}
      />

      <NewPayableModal
        open={openNew}
        onClose={() => setOpenNew(false)}
        onCreated={() => { void load() }}
      />

      <BatchImportModal
        open={openBatch}
        onClose={() => setOpenBatch(false)}
        onSubmitted={() => { void load() }}
      />
    </S.Wrapper>
  )
}

export default DashboardPage
