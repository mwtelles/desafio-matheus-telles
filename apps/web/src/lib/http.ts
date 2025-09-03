import axios from 'axios'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5029',
  headers: { 'Content-Type': 'application/json' },
})

type GetToken = () => string | null
let getAccessToken: GetToken | null = null
let onLogout: (() => void) | null = null

export function bindAuth(_getAccessToken: GetToken, _onLogout: () => void) {
  getAccessToken = _getAccessToken
  onLogout = _onLogout
}

http.interceptors.request.use((config) => {
  const token = getAccessToken?.()
  if (token) {
    config.headers = config.headers ?? {}
    ;(config.headers as any).Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status
    if (status === 401) onLogout?.()
    return Promise.reject(error)
  },
)
