import { http } from '../lib/http'

export type Assignor = { id: string; document: string; email: string; phone: string; name: string }

export async function listAssignors(q?: string) {
  const { data } = await http.get<Assignor[]>('/integrations/assignor', { params: q ? { q } : undefined })
  return data
}

export async function getAssignor(id: string) {
  const { data } = await http.get<Assignor>(`/integrations/assignor/${id}`)
  return data
}

export async function createAssignor(payload: Assignor) {
  const { data } = await http.post<Assignor>('/integrations/assignor', payload)
  return data
}

export async function updateAssignor(id: string, payload: Partial<Assignor>) {
  const { data } = await http.put<Assignor>(`/integrations/assignor/${id}`, payload)
  return data
}

export async function deleteAssignor(id: string) {
  const { data } = await http.delete<{ id: string }>(`/integrations/assignor/${id}`)
  return data
}
