import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: { user: { findUnique: jest.Mock } };
  let jwt: { signAsync: jest.Mock };

  const OLD_ENV = process.env;

  beforeEach(async () => {
    process.env = { ...OLD_ENV, JWT_SECRET: 'ci-secret' };

    prisma = { user: { findUnique: jest.fn() } };
    jwt = { signAsync: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    process.env = OLD_ENV;
    jest.clearAllMocks();
  });

  it('login OK -> retorna token e expiresIn=60', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-123',
      login: 'aprovame',
      password: 'aprovame',
      scopes: 'assignor:read,payable:read',
    });
    jwt.signAsync.mockResolvedValue('token-xyz');

    const res = await service.login('aprovame', 'aprovame');

    expect(res).toEqual({ access_token: 'token-xyz', expiresIn: 60 });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { login: 'aprovame' } });
    expect(jwt.signAsync).toHaveBeenCalledWith(
      { sub: 'u-123', login: 'aprovame', scopes: 'assignor:read,payable:read' },
      { secret: 'ci-secret', expiresIn: '60s' }
    );
  });

  it('login com usuário inexistente -> NotFoundException', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login('nope', '123')).rejects.toThrow(
      new NotFoundException('Usuário não encontrado')
    );
  });

  it('login com senha inválida -> NotFoundException', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-1',
      login: 'aprovame',
      password: 'senha-correta',
      scopes: 'users:read',
    });
    await expect(service.login('aprovame', 'errada')).rejects.toThrow(
      new NotFoundException('Credenciais inválidas')
    );
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('payload usa scopes vazio quando indefinido', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-2',
      login: 'aprovame',
      password: 'aprovame',
      scopes: undefined,
    });
    jwt.signAsync.mockResolvedValue('t');

    await service.login('aprovame', 'aprovame');

    expect(jwt.signAsync).toHaveBeenCalledWith(
      { sub: 'u-2', login: 'aprovame', scopes: '' },
      { secret: 'ci-secret', expiresIn: '60s' }
    );
  });
});
