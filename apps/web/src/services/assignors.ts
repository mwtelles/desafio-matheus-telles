import { http } from '../lib/http'

export type Assignor = { id: string; document: string; email: string; phone: string; name: string }

export async function listAssignors() {
  const { data } = await http.get<Assignor[]>('/integrations/assignor')
  return data
}

export async function getAssignor(id: string) {
  const { data } = await http.get<Assignor>('/integrations/assignor/' + id)
  return data
}

export async function createAssignor(input: Assignor) {
  const { data } = await http.post<Assignor>('/integrations/assignor', input)
  return data
}
