import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { http, bindAuth } from '../../lib/http'
import { useNotify } from '../Notify'

function decodeJwt(token: string): any | null {
  try {
    const base = token.split('.')[1]
    const json = atob(base.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json)
  } catch { return null }
}

function getExp(token: string | null): number | null {
  if (!token) return null
  const p = decodeJwt(token)
  return typeof p?.exp === 'number' ? p.exp : null
}

function isExpired(token: string | null): boolean {
  const exp = getExp(token)
  if (!exp) return false
  const nowSec = Math.floor(Date.now() / 1000)
  return nowSec >= exp
}

export type AuthUser = { id: string; login: string } | null
type Tokens = { accessToken: string; refreshToken?: string | null }

export type AuthContextValue = {
  user: AuthUser
  accessToken: string | null
  isAuthenticated: () => boolean
  login: (login: string, password: string) => Promise<void>
  logout: () => void
  getAccessToken: () => string | null
}

const AuthCtx = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'bankme.auth'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const notify = useNotify()

  const persist = useCallback((tokens?: Tokens, userArg?: AuthUser) => {
    const data = {
      accessToken: tokens?.accessToken ?? accessToken,
      refreshToken: tokens?.refreshToken ?? null,
      user: userArg ?? user,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [accessToken, user])

  const load = useCallback(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      setAccessToken(parsed.accessToken ?? null)
      setUser(parsed.user ?? null)
    } catch {}
  }, [])

  const setTokens = useCallback((t: Tokens, u?: AuthUser) => {
    setAccessToken(t.accessToken)
    persist(t, u ?? user)
  }, [persist, user])

  const login = useCallback(async (login: string, password: string) => {
    const { data } = await http.post<{ access_token: string; expiresIn: number }>(
      '/integrations/auth',
      { login, password },
    )
    const token = data.access_token
    const payload = decodeJwt(token)
    const u: AuthUser = payload ? { id: String(payload.sub ?? ''), login: String(payload.login ?? login) } : { id: '', login }
    setUser(u)
    setTokens({ accessToken: token, refreshToken: null }, u)
    notify.success('Login realizado com sucesso.', 'Autenticação')
  }, [setTokens, notify])

  const logout = useCallback(() => {
    setUser(null)
    setAccessToken(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const readStoredToken = () => {
    try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')?.accessToken as string | null) ?? null }
    catch { return null }
  }

  const isAuthenticated = useCallback(() => {
    const token = accessToken ?? readStoredToken()
    if (!token) return false
    if (isExpired(token)) return false
    return true
  }, [accessToken])

  useEffect(() => {
    bindAuth(() => accessToken ?? readStoredToken(), logout)
  }, [accessToken, logout])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (accessToken && isExpired(accessToken)) {
      notify.warning('Sessão expirada. Faça login novamente.', 'Autenticação')
      logout()
    }
  }, [accessToken, logout, notify])

  const value = useMemo<AuthContextValue>(() => ({
    user, accessToken, isAuthenticated, login, logout, getAccessToken: () => accessToken ?? readStoredToken(),
  }), [user, accessToken, isAuthenticated, login, logout])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
