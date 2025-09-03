import { http } from '../lib/http'

export async function submitBatch(payload: unknown) {
  const { data } = await http.post<{ jobId: string }>('/integrations/payable/batch', payload)
  return data
}
