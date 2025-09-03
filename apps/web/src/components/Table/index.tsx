import React, { useMemo, useState } from 'react'
import * as S from './style'

export type Align = 'left' | 'center' | 'right'
export type SortDirection = 'asc' | 'desc'

export type Column<T> = {
  key: string
  header: React.ReactNode
  accessor?: (row: T) => unknown
  render?: (row: T) => React.ReactNode
  width?: string
  align?: Align
  sortable?: boolean
}

export type TableProps<T> = {
  columns: Column<T>[]
  data: T[]
  getRowId?: (row: T, index: number) => string | number
  isLoading?: boolean
  loadingRows?: number
  emptyMessage?: string
  stickyHeader?: boolean
  zebra?: boolean
  density?: 'comfortable' | 'compact'
  initialSort?: { key: string; direction: SortDirection }
  pageSize?: number
  pageSizeOptions?: number[]
  onRowClick?: (row: T) => void
}

function defaultAccessor<T>(row: T, key: string) {
  // @ts-ignore
  return row?.[key]
}

export default function Table<T>({
  columns,
  data,
  getRowId,
  isLoading,
  loadingRows = 6,
  emptyMessage = 'Nenhum registro encontrado.',
  stickyHeader = true,
  zebra = true,
  density = 'comfortable',
  initialSort,
  pageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  onRowClick,
}: TableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(initialSort?.key ?? null)
  const [sortDir, setSortDir] = useState<SortDirection>(initialSort?.direction ?? 'asc')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(pageSize)

  const sortableColumns = useMemo(() => new Set(columns.filter(c => c.sortable).map(c => c.key)), [columns])

  const sortedData = useMemo(() => {
    if (!sortKey) return data
    const col = columns.find(c => c.key === sortKey)
    if (!col) return data
    const getVal = col.accessor ? (row: T) => col.accessor!(row) : (row: T) => defaultAccessor(row, col.key)
    const copied = [...data]
    copied.sort((a, b) => {
      const va = getVal(a)
      const vb = getVal(b)
      const na = va instanceof Date ? va.getTime() : (typeof va === 'string' ? va.toLowerCase() : va)
      const nb = vb instanceof Date ? vb.getTime() : (typeof vb === 'string' ? vb.toLowerCase() : vb)
      if (na == null && nb == null) return 0
      if (na == null) return sortDir === 'asc' ? 1 : -1
      if (nb == null) return sortDir === 'asc' ? -1 : 1
      if (na < nb) return sortDir === 'asc' ? -1 : 1
      if (na > nb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return copied
  }, [data, columns, sortKey, sortDir])

  const pageCount = Math.max(1, Math.ceil(sortedData.length / rowsPerPage))
  const currentPage = Math.min(page, pageCount - 1)
  const pageStart = currentPage * rowsPerPage
  const pageRows = sortedData.slice(pageStart, pageStart + rowsPerPage)

  const handleSort = (key: string) => {
    if (!sortableColumns.has(key)) return
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir('asc')
    } else {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))
    }
    setPage(0)
  }

  const handleChangeRows = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(e.target.value))
    setPage(0)
  }

  const densityPx = density === 'compact' ? 10 : 14

  return (
    <S.Card>
      <S.Viewport role="region" aria-label="Tabela" tabIndex={0}>
        <S.Table $sticky={stickyHeader} $zebra={zebra} $density={densityPx}>
          <thead>
            <tr>
              {columns.map(col => {
                const isSortable = !!col.sortable
                const isActive = sortKey === col.key
                const dir = isActive ? sortDir : undefined
                const align = col.align ?? 'left'
                return (
                  <S.Th
                    key={col.key}
                    style={{ width: col.width }}
                    data-align={align}
                    aria-sort={isActive ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    {isSortable ? (
                      <S.SortButton
                        type="button"
                        onClick={() => handleSort(col.key)}
                        aria-label={`Ordenar por ${String(col.header)}`}
                        data-active={isActive || undefined}
                      >
                        <span>{col.header}</span>
                        <S.SortIcon aria-hidden data-dir={dir} viewBox="0 0 24 24">
                          <path d="M7 14l5 5 5-5" />
                          <path d="M7 10l5-5 5 5" />
                        </S.SortIcon>
                      </S.SortButton>
                    ) : (
                      <S.StaticHeader>{col.header}</S.StaticHeader>
                    )}
                  </S.Th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: loadingRows }).map((_, i) => (
                  <S.SkeletonRow key={`s-${i}`}>
                    {columns.map((c, idx) => (
                      <S.Td key={idx} data-align={c.align ?? 'left'}>
                        <S.Skeleton $w={idx % 3 === 0 ? 80 : idx % 3 === 1 ? 140 : 60} />
                      </S.Td>
                    ))}
                  </S.SkeletonRow>
                ))
              : pageRows.length > 0
              ? pageRows.map((row, i) => {
                  const id = getRowId?.(row, i) ?? i
                  const clickable = !!onRowClick
                  return (
                    <S.Tr
                      key={id}
                      data-clickable={clickable || undefined}
                      onClick={clickable ? () => onRowClick!(row) : undefined}
                    >
                      {columns.map((c, idx) => {
                        const align = c.align ?? 'left'
                        const content = c.render ? c.render(row) : (c.accessor ? c.accessor(row) : defaultAccessor(row, c.key))
                        return (
                          <S.Td key={idx} data-align={align} title={typeof content === 'string' ? content : undefined}>
                            {content as React.ReactNode}
                          </S.Td>
                        )
                      })}
                    </S.Tr>
                  )
                })
              : (
                <tr>
                  <S.EmptyTd colSpan={columns.length}>
                    <S.EmptyState>
                      <S.EmptyDot aria-hidden />
                      <div>
                        <strong>Sem dados</strong>
                        <span>{emptyMessage}</span>
                      </div>
                    </S.EmptyState>
                  </S.EmptyTd>
                </tr>
              )
            }
          </tbody>
        </S.Table>
      </S.Viewport>
      <S.Footer>
        <S.RowsPerPage>
          <label>
            Linhas:
            <select value={rowsPerPage} onChange={handleChangeRows}>
              {pageSizeOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </label>
        </S.RowsPerPage>
        <S.Pagination>
          <S.PageBtn
            type="button"
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            aria-label="Página anterior"
          >
            <S.ChevronIcon $rotate />
          </S.PageBtn>
          <S.PageInfo>
            Página <b>{currentPage + 1}</b> de <b>{pageCount}</b>
          </S.PageInfo>
          <S.PageBtn
            type="button"
            onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
            disabled={currentPage >= pageCount - 1}
            aria-label="Próxima página"
          >
            <S.ChevronIcon />
          </S.PageBtn>
        </S.Pagination>
      </S.Footer>
    </S.Card>
  )
}
