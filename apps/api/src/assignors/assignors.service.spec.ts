import { AssignorsService } from './assignors.service'
import { ConflictException, NotFoundException } from '@nestjs/common'

class PrismaMock {
  assignor = {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    upsert: jest.fn()
  }
}

describe('AssignorsService', () => {
  let service: AssignorsService
  let prisma: PrismaMock

  beforeEach(() => {
    prisma = new PrismaMock()
    service = new AssignorsService(prisma as any)
  })

  it('create', async () => {
    const dto: any = { id: 'a', document: 'd', email: 'e', phone: 'p', name: 'n' }
    prisma.assignor.create.mockResolvedValue(dto)
    await expect(service.create(dto)).resolves.toEqual(dto)
  })

  it('create unique conflict', async () => {
    prisma.assignor.create.mockRejectedValue({ code: 'P2002' })
    await expect(service.create({} as any)).rejects.toBeInstanceOf(ConflictException)
  })

  it('findById not found', async () => {
    prisma.assignor.findUnique.mockResolvedValue(null)
    await expect(service.findById('x')).rejects.toBeInstanceOf(NotFoundException)
  })

  it('update ok', async () => {
    prisma.assignor.update.mockResolvedValue({ id: 'a' })
    await expect(service.update('a', { name: 'z' })).resolves.toEqual({ id: 'a' })
  })

  it('update not found', async () => {
    prisma.assignor.update.mockRejectedValue({ code: 'P2025' })
    await expect(service.update('a', { name: 'z' })).rejects.toBeInstanceOf(NotFoundException)
  })

  it('upsert ok', async () => {
    prisma.assignor.upsert.mockResolvedValue({ id: 'a' })
    await expect(service.upsert({ id: 'a' } as any)).resolves.toEqual({ id: 'a' })
  })

  it('upsert conflict', async () => {
    prisma.assignor.upsert.mockRejectedValue({ code: 'P2002' })
    await expect(service.upsert({ id: 'a' } as any)).rejects.toBeInstanceOf(ConflictException)
  })

  it('remove ok', async () => {
    prisma.assignor.delete.mockResolvedValue({ id: 'a' })
    await expect(service.remove('a')).resolves.toEqual({ id: 'a' })
  })

  it('remove not found', async () => {
    prisma.assignor.delete.mockRejectedValue({ code: 'P2025' })
    await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException)
  })
})
