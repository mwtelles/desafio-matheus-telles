import { http } from '../lib/http'

export type Payable = {
  id: string
  value: number
  emissionDate: string
  assignor?: { id: string; name?: string } | null
}
export type PayableListItem = Pick<Payable, 'id' | 'value' | 'emissionDate'>

export async function listPayables() {
  const { data } = await http.get<PayableListItem[]>('/integrations/payable')
  return data
}

export async function getPayable(id: string) {
  const { data } = await http.get<Payable>('/integrations/payable/' + id)
  return data
}

export async function createPayable(input: { id: string; value: number; emissionDate: string; assignorId: string }) {
  const body = { payable: { id: input.id, value: input.value, emissionDate: input.emissionDate }, assignor: { id: input.assignorId } }
  const { data } = await http.post<Payable>('/integrations/payable', body)
  return data
}

export async function updatePayable(id: string, input: { value: number; emissionDate: string; assignorId: string }) {
  const body = { payable: { value: input.value, emissionDate: input.emissionDate }, assignor: { id: input.assignorId } }
  const { data } = await http.put<Payable>('/integrations/payable/' + id, body)
  return data
}

export async function deletePayable(id: string) {
  await http.delete('/integrations/payable/' + id)
}
