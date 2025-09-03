import React, { useEffect, useMemo, useState } from 'react'
import * as S from './style'
import { listAssignors, type Assignor } from '../../../services/assignors'
import NewAssignorModal from './Modals/NewModal'
import DetailsAssignorModal from './Modals/DetailsModal'

const AssignorsPage: React.FC = () => {
  const [items, setItems] = useState<Assignor[]>([])
  const [loading, setLoading] = useState(false)
  const [openNew, setOpenNew] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await listAssignors()
      setItems(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const rows = useMemo(() => items, [items])

  return (
    <S.Wrapper>
      <S.Header>
        <S.Title>Cedentes</S.Title>
        <S.Actions>
          <S.Button onClick={() => setOpenNew(true)}>Novo</S.Button>
        </S.Actions>
      </S.Header>

      <S.Table>
        <thead>
          <tr><th>ID</th><th>Nome</th><th>Documento</th><th>Email</th><th>Telefone</th><th></th></tr>
        </thead>
        <tbody>
          {rows.map(a => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.name}</td>
              <td>{a.document}</td>
              <td>{a.email}</td>
              <td>{a.phone}</td>
              <td><S.LinkLike onClick={() => setOpenId(a.id)}>Detalhes</S.LinkLike></td>
            </tr>
          ))}
          {!loading && rows.length === 0 && (
            <tr><td colSpan={6}><S.Empty>Nenhum cedente encontrado.</S.Empty></td></tr>
          )}
        </tbody>
      </S.Table>

      <NewAssignorModal
        open={openNew}
        onClose={() => setOpenNew(false)}
        onCreated={() => { void load() }}
      />

      <DetailsAssignorModal
        id={openId}
        onClose={() => setOpenId(null)}
        onUpdated={() => { void load() }}
        onDeleted={() => { void load() }}
      />
    </S.Wrapper>
  )
}

export default AssignorsPage
