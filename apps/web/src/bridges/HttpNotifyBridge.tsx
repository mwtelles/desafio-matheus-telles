import { useEffect } from 'react'
import { http } from '../lib/http'
import { useNotify } from '../contexts/Notify'

const HttpNotifyBridge = () => {
  const { error } = useNotify()
  useEffect(() => {
    const id = http.interceptors.response.use(
      (res) => res,
      (err) => {
        const status = err?.response?.status
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Ocorreu um erro ao processar sua solicitação.'
        if (status === 401) {
          error('Sessão expirada. Faça login novamente.', 'Autenticação')
        } else {
          error(msg, `Erro ${status ?? ''}`.trim())
        }
        return Promise.reject(err)
      }
    )
    return () => { http.interceptors.response.eject(id) }
  }, [error])
  return null
}

export default HttpNotifyBridge
