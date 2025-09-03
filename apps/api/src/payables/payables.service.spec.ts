import { PayablesService } from './payables.service'
import { BadRequestException, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'

class PrismaMock {
  assignor = { findUnique: jest.fn() }
  payable = {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn()
  }
}

describe('PayablesService', () => {
  let service: PayablesService
  let prisma: PrismaMock

  beforeEach(() => {
    prisma = new PrismaMock()
    service = new PayablesService(prisma as any)
  })

  it('create missing assignor', async () => {
    prisma.assignor.findUnique.mockResolvedValue(null)
    await expect(service.create({ assignorId: 'x' } as any)).rejects.toBeInstanceOf(BadRequestException)
  })

  it('create ok', async () => {
    prisma.assignor.findUnique.mockResolvedValue({ id: 'a' })
    const payload: any = { id: 'p', value: 10.5, emissionDate: '2025-09-02T00:00:00.000Z', assignorId: 'a' }
    prisma.payable.create.mockImplementation(async (args: any) => {
      return { ...payload, value: new Prisma.Decimal(payload.value), emissionDate: new Date(payload.emissionDate) }
    })
    const r = await service.create(payload)
    expect(r.id).toBe('p')
  })

  it('findById not found', async () => {
    prisma.payable.findUnique.mockResolvedValue(null)
    await expect(service.findById('x')).rejects.toBeInstanceOf(NotFoundException)
  })

  it('update not found', async () => {
    prisma.payable.update.mockRejectedValue({ code: 'P2025' })
    await expect(service.update('x', { value: 1 } as any)).rejects.toBeInstanceOf(NotFoundException)
  })

  it('update assignor not exists', async () => {
    prisma.assignor.findUnique.mockResolvedValue(null)
    await expect(service.update('p', { assignorId: 'nope' })).rejects.toBeInstanceOf(BadRequestException)
  })

  it('remove not found', async () => {
    prisma.payable.delete.mockRejectedValue({ code: 'P2025' })
    await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException)
  })

  it('create duplicate id -> ConflictException', async () => {
    prisma.assignor.findUnique.mockResolvedValue({ id: 'a' })
    prisma.payable.create.mockRejectedValue({ code: 'P2002' })
    await expect(service.create({
      id: 'dup',
      value: 10,
      emissionDate: '2025-09-02T00:00:00.000Z',
      assignorId: 'a'
    } as any)).rejects.toMatchObject({ status: 409 })
  })
})
