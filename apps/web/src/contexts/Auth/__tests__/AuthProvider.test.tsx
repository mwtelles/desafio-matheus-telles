import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { AuthProvider, useAuth } from '../'
import { http, bindAuth } from '../../../lib/http'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../lib/http', () => {
  const post = vi.fn()
  return {
    http: { post, interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
    bindAuth: vi.fn()
  }
})

function makeToken(payload: Record<string, any>) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const base64url = (obj: any) => Buffer.from(JSON.stringify(obj)).toString('base64url')
  return `${base64url(header)}.${base64url(payload)}.sig`
}

function Consumer() {
  const { isAuthenticated, login, logout, user, accessToken } = useAuth()
  return (
    <div>
      <div data-testid="auth">{String(isAuthenticated())}</div>
      <div data-testid="user">{user?.login ?? ''}</div>
      <div data-testid="token">{accessToken ? 'yes' : 'no'}</div>
      <button onClick={() => login('aprovame', 'aprovame')}>do-login</button>
      <button onClick={logout}>do-logout</button>
    </div>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('realiza login, persiste no storage e faz logout', async () => {
    const exp = Math.floor(Date.now() / 1000) + 60
    const token = makeToken({ sub: 'user-id', login: 'aprovame', exp })
    vi.mocked(http.post as any).mockResolvedValueOnce({ data: { access_token: token, expiresIn: 60 } })

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    )

    const user = userEvent.setup()

    expect(screen.getByTestId('auth')).toHaveTextContent('false')
    expect(screen.getByTestId('token')).toHaveTextContent('no')

    await user.click(screen.getByText('do-login'))

    await waitFor(() => {
      expect(screen.getByTestId('auth')).toHaveTextContent('true')
      expect(screen.getByTestId('user')).toHaveTextContent('aprovame')
      expect(screen.getByTestId('token')).toHaveTextContent('yes')
    })

    const saved = localStorage.getItem('bankme.auth') || ''
    expect(saved).toContain('accessToken')
    expect(saved).toContain('aprovame')

    await user.click(screen.getByText('do-logout'))

    await waitFor(() => {
      expect(screen.getByTestId('auth')).toHaveTextContent('false')
      expect(screen.getByTestId('user')).toHaveTextContent('')
      expect(screen.getByTestId('token')).toHaveTextContent('no')
    })

    expect(bindAuth).toHaveBeenCalled()
  })
})
