import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

const API_URL = (import.meta as any).env.VITE_API_URL ?? 'http://localhost:5029'

const schema = z.object({
  payable: z.object({
    id: z.uuidv4(),
    value: z.number().min(0.01),
    emissionDate: z.iso.datetime()
  }),
  assignor: z.object({
    id: z.uuidv4(),
    document: z.string().min(1).max(30),
    email: z.email().max(140),
    phone: z.string().min(1).max(20),
    name: z.string().min(1).max(140)
  })
})

type FormData = z.infer<typeof schema>

export default function App() {
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      payable: { id: '', value: 0.01, emissionDate: '' },
      assignor: { id: '', document: '', email: '', phone: '', name: '' }
    }
  })
  const [status, setStatus] = useState<number | null>(null)
  const [response, setResponse] = useState<string>('')

  const onSubmit = async (data: FormData) => {
    setStatus(null)
    setResponse('')
    const res = await fetch(`${API_URL}/integrations/payable`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    setStatus(res.status)
    const json = await res.json().catch(() => ({}))
    setResponse(JSON.stringify(json, null, 2))
  }

  return (
    <div style={{ maxWidth: 920, margin: '40px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Bankme Web – Nível 1</h1>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: 12 }}>
        <fieldset style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
          <legend>Payable</legend>
          <label>id
            <input style={{ width: '100%' }} {...register('payable.id')} placeholder="uuid v4" />
          </label>
          {errors.payable?.id && <small style={{ color: 'crimson' }}>{errors.payable.id.message as string}</small>}
          <label>value
            <input style={{ width: '100%' }} type="number" step="0.01" {...register('payable.value', { valueAsNumber: true })} />
          </label>
          {errors.payable?.value && <small style={{ color: 'crimson' }}>{errors.payable.value.message as string}</small>}
          <label>emissionDate
            <input
              style={{ width: '100%' }}
              type="datetime-local"
              onChange={(e) => setValue('payable.emissionDate', new Date(e.target.value).toISOString(), { shouldValidate: true })}
            />
          </label>
          {errors.payable?.emissionDate && <small style={{ color: 'crimson' }}>{errors.payable.emissionDate.message as string}</small>}
        </fieldset>

        <fieldset style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
          <legend>Assignor</legend>
          <label>id
            <input style={{ width: '100%' }} {...register('assignor.id')} placeholder="uuid v4" />
          </label>
          {errors.assignor?.id && <small style={{ color: 'crimson' }}>{errors.assignor.id.message as string}</small>}
          <label>document
            <input style={{ width: '100%' }} {...register('assignor.document')} />
          </label>
          {errors.assignor?.document && <small style={{ color: 'crimson' }}>{errors.assignor.document.message as string}</small>}
          <label>email
            <input style={{ width: '100%' }} type="email" {...register('assignor.email')} />
          </label>
          {errors.assignor?.email && <small style={{ color: 'crimson' }}>{errors.assignor.email.message as string}</small>}
          <label>phone
            <input style={{ width: '100%' }} {...register('assignor.phone')} />
          </label>
          {errors.assignor?.phone && <small style={{ color: 'crimson' }}>{errors.assignor.phone.message as string}</small>}
          <label>name
            <input style={{ width: '100%' }} {...register('assignor.name')} />
          </label>
          {errors.assignor?.name && <small style={{ color: 'crimson' }}>{errors.assignor.name.message as string}</small>}
        </fieldset>

        <button type="submit">Cadastrar</button>
      </form>

      <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
        {status !== null && <span>Status: {status}</span>}
      </div>

      {response && (
        <pre style={{ background: '#111', color: '#eee', padding: 12, borderRadius: 8, marginTop: 12, overflowX: 'auto' }}>
{response}
        </pre>
      )}
    </div>
  )
}
