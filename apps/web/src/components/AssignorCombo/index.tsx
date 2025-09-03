import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import * as S from './style'
import { listAssignors, type Assignor } from '../../services/assignors'

type Props = {
  value?: string
  onChange?: (id: string) => void
  disabled?: boolean
  placeholder?: string
}

const AssignorCombo: React.FC<Props> = ({ value, onChange, disabled, placeholder }) => {
  const [options, setOptions] = useState<Assignor[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 })
  const controlRef = useRef<HTMLButtonElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const data = await listAssignors()
        if (active) setOptions(data)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const selected = useMemo(() => options.find(o => o.id === value) || null, [options, value])

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return options
    return options.filter(o =>
      o.name.toLowerCase().includes(t) ||
      o.document.toLowerCase().includes(t) ||
      o.email.toLowerCase().includes(t) ||
      o.id.toLowerCase().includes(t)
    )
  }, [options, q])

  const updatePosition = useCallback(() => {
    const el = controlRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const margin = 8
    const width = Math.min(r.width, window.innerWidth - margin * 2)
    const left = Math.min(Math.max(margin, r.left), window.innerWidth - margin - width)
    const top = r.bottom + 6
    setCoords({ top, left, width })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onScroll = () => updatePosition()
    const onResize = () => updatePosition()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    setActiveIndex(0)
    requestAnimationFrame(() => searchRef.current?.focus())
  }, [open, filtered.length])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (controlRef.current?.contains(target)) return
      if (listRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('mousedown', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const selectByIndex = (idx: number) => {
    const item = filtered[idx]
    if (!item) return
    onChange?.(item.id)
    setOpen(false)
    controlRef.current?.focus()
  }

  const onControlKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (disabled) return
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
    }
  }

  const onListKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(i => Math.min(filtered.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(i => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      selectByIndex(activeIndex)
    }
  }

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  return (
    <>
      <S.Control
        ref={controlRef}
        type="button"
        disabled={disabled || loading}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen(o => !o)}
        onKeyDown={onControlKeyDown}
      >
        {selected ? (
          <S.Value>{selected.name} • {selected.document}</S.Value>
        ) : (
          <S.Placeholder>{loading ? 'Carregando…' : (placeholder ?? 'Selecione um cedente')}</S.Placeholder>
        )}
        <S.Chevron aria-hidden viewBox="0 0 24 24">
          <path d="M6 9l6 6 6-6" />
        </S.Chevron>
      </S.Control>

      {open && createPortal(
        <S.Popover
          id={listboxId}
          role="listbox"
          ref={listRef}
          tabIndex={-1}
          style={{ top: coords.top, left: coords.left, width: coords.width }}
          onKeyDown={onListKeyDown}
        >
          <S.Search
            ref={searchRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, doc, email..."
            disabled={disabled || loading}
          />
          {loading ? (
            <S.Empty>Carregando…</S.Empty>
          ) : filtered.length === 0 ? (
            <S.Empty>Nenhum cedente encontrado.</S.Empty>
          ) : (
            <S.List>
              {filtered.map((a, idx) => (
                <S.Option
                  key={a.id}
                  role="option"
                  aria-selected={a.id === value}
                  data-active={idx === activeIndex || undefined}
                  data-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectByIndex(idx)}
                  title={`${a.name} • ${a.document} • ${a.email}`}
                >
                  <S.OptionName>{a.name}</S.OptionName>
                  <S.OptionMeta>{a.document}</S.OptionMeta>
                </S.Option>
              ))}
            </S.List>
          )}
        </S.Popover>,
        document.body
      )}
    </>
  )
}

export default AssignorCombo
