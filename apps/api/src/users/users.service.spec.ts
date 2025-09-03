import { UsersService } from './users.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

class PrismaMock {
  user = {
    create: jest.fn(),
    findUnique: jest.fn(),
  };
}

describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaMock;

  beforeEach(() => {
    prisma = new PrismaMock();
    service = new UsersService(prisma as any);
    jest.clearAllMocks();
  });

  it('create: ok com scopes default vazio', async () => {
    prisma.user.create.mockResolvedValue({
      id: 'u1',
      login: 'aprovame',
      password: 'aprovame',
      scopes: '',
    });

    const res = await service.create({ login: 'aprovame', password: 'aprovame' } as any);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { login: 'aprovame', password: 'aprovame', scopes: '' },
    });
    expect(res.login).toBe('aprovame');
    expect(res.scopes).toBe('');
  });

  it('create: ok respeita scopes informados', async () => {
    prisma.user.create.mockResolvedValue({
      id: 'u2',
      login: 'ops',
      password: '123',
      scopes: 'users:read,users:write',
    });

    const res = await service.create({
      login: 'ops',
      password: '123',
      scopes: 'users:read,users:write',
    } as any);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { login: 'ops', password: '123', scopes: 'users:read,users:write' },
    });
    expect(res.scopes).toBe('users:read,users:write');
  });

  it('create: P2002 -> ConflictException', async () => {
    prisma.user.create.mockRejectedValue({ code: 'P2002' });

    await expect(
      service.create({ login: 'dup', password: 'x' } as any)
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('findByLogin: ok', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      login: 'aprovame',
      password: 'aprovame',
      scopes: '',
    });

    const res = await service.findByLogin('aprovame');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { login: 'aprovame' } });
    expect(res.id).toBe('u1');
  });

  it('findByLogin: not found -> NotFoundException', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.findByLogin('nope')).rejects.toBeInstanceOf(NotFoundException);
  });
});
