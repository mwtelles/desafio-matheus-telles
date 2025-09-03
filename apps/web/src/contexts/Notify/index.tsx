import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export type NoticeType = 'success' | 'error' | 'info' | 'warning'

export type Notice = {
  id: string
  type: NoticeType
  title?: string
  message?: string
  duration?: number
}

type Ctx = {
  notices: Notice[]
  notify: (n: Omit<Notice, 'id'>) => string
  success: (message: string, title?: string, opts?: Partial<Notice>) => string
  error: (message: string, title?: string, opts?: Partial<Notice>) => string
  info: (message: string, title?: string, opts?: Partial<Notice>) => string
  warning: (message: string, title?: string, opts?: Partial<Notice>) => string
  remove: (id: string) => void
  clear: () => void
}

const NotifyCtx = createContext<Ctx | null>(null)

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export const NotifyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notices, setNotices] = useState<Notice[]>([])
  const timers = useRef<Record<string, number>>({})

  const remove = useCallback((id: string) => {
    setNotices((ns) => ns.filter((n) => n.id !== id))
    const t = timers.current[id]
    if (t) { window.clearTimeout(t); delete timers.current[id] }
  }, [])

  const clear = useCallback(() => {
    Object.values(timers.current).forEach((t) => window.clearTimeout(t))
    timers.current = {}
    setNotices([])
  }, [])

  const notify = useCallback<Ctx['notify']>((n) => {
    const id = makeId()
    const duration = n.duration ?? 4000
    const entry: Notice = { ...n, id, duration }
    setNotices((ns) => [entry, ...ns])
    if (duration > 0) {
      timers.current[id] = window.setTimeout(() => remove(id), duration)
    }
    return id
  }, [remove])

  const typed = {
    success: (message: string, title?: string, opts?: Partial<Notice>) =>
      notify({ type: 'success', message, title, duration: opts?.duration }),
    error: (message: string, title?: string, opts?: Partial<Notice>) =>
      notify({ type: 'error', message, title, duration: opts?.duration }),
    info: (message: string, title?: string, opts?: Partial<Notice>) =>
      notify({ type: 'info', message, title, duration: opts?.duration }),
    warning: (message: string, title?: string, opts?: Partial<Notice>) =>
      notify({ type: 'warning', message, title, duration: opts?.duration }),
  }

  const value = useMemo<Ctx>(() => ({
    notices, notify, remove, clear, ...typed
  }), [notices, notify, remove, clear])

  return <NotifyCtx.Provider value={value}>{children}</NotifyCtx.Provider>
}

export const useNotify = () => {
  const ctx = useContext(NotifyCtx)
  if (!ctx) throw new Error('useNotify must be used within NotifyProvider')
  return ctx
}
