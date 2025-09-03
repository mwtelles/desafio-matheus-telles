import { INestApplication, ValidationPipe, BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import helmet from 'helmet';
import { json, urlencoded } from 'express';
import { ValidationError } from 'class-validator';

process.env.QUEUES_ENABLED = process.env.QUEUES_ENABLED ?? 'false';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'ci-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'file:./test.db';

function formatErrors(errors: ValidationError[], parent = ''): any[] {
  const out: any[] = [];
  for (const e of errors) {
    const field = parent ? `${parent}.${e.property}` : e.property;
    if (e.constraints) {
      for (const [code, message] of Object.entries(e.constraints)) {
        out.push({ field, code, message });
      }
    }
    if (e.children && e.children.length) {
      out.push(...formatErrors(e.children, field));
    }
  }
  return out;
}

describe('E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    app.use(helmet());
    app.enableCors({ origin: true, credentials: true });
    app.use(json({ limit: '5mb' }));
    app.use(urlencoded({ extended: true, limit: '5mb' }));
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (validationErrors: ValidationError[] = []) => {
        const errors = formatErrors(validationErrors);
        return new BadRequestException({ errors });
      },
    }));

    prisma = app.get(PrismaService);
    await app.init();

    await prisma.user.upsert({
      where: { login: 'aprovame' },
      update: { scopes: 'assignor:read,assignor:write,payable:read,payable:write' },
      create: { login: 'aprovame', password: 'aprovame', scopes: 'assignor:read,assignor:write,payable:read,payable:write' },
    });

    const auth = await request(app.getHttpServer())
      .post('/integrations/auth')
      .send({ login: 'aprovame', password: 'aprovame' })
      .expect(200);

    token = auth.body.access_token;
  });

  beforeEach(async () => {
    await prisma.payable.deleteMany();
    await prisma.assignor.deleteMany();
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('rota protegida sem token retorna 401', async () => {
    await request(app.getHttpServer()).get('/integrations/assignor/some-id').expect(401);
  });

  it('assignor CRUD', async () => {
    const a = {
      id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10',
      document: '12345678901',
      email: 'cedente@example.com',
      phone: '+5511999999999',
      name: 'Empresa XYZ',
    };

    const created = await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a)
      .expect(201);
    expect(created.body.id).toBe(a.id);

    const got = await request(app.getHttpServer())
      .get(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(got.body.email).toBe(a.email);

    const upd = await request(app.getHttpServer())
      .put(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Empresa XYZ Nova' })
      .expect(200);
    expect(upd.body.name).toBe('Empresa XYZ Nova');

    await request(app.getHttpServer())
      .delete(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('payable CRUD direto', async () => {
    const a = {
      id: 'b1a6e5f9-5a2c-4c87-9a5d-41f9f8a5b9a1',
      document: '12345678902',
      email: 'a2@example.com',
      phone: '+5511888888888',
      name: 'Outra SA',
    };
    await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a)
      .expect(201);

    const p = {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      value: 123.45,
      emissionDate: new Date().toISOString(),
      assignorId: a.id,
    };
    await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p)
      .expect(201);

    const got = await request(app.getHttpServer())
      .get(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(got.body.assignorId).toBe(a.id);

    const upd = await request(app.getHttpServer())
      .put(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: 199.99 })
      .expect(200);
    expect(Number(upd.body.value)).toBeCloseTo(199.99, 2);

    await request(app.getHttpServer())
      .delete(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('payable with-assignor integrado', async () => {
    const body = {
      payable: {
        id: '98a7b8c9-1234-4def-8abc-0123456789ab',
        value: 250.5,
        emissionDate: new Date().toISOString(),
      },
      assignor: {
        id: 'f3a0d5c1-4b2e-4d7f-8c9a-7e6d5c4b3a21',
        document: '12345678903',
        email: 'novo@example.com',
        phone: '+5511777777777',
        name: 'Nova Ltda',
      },
    };
    const res = await request(app.getHttpServer())
      .post('/integrations/payable/with-assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(body)
      .expect(201);

    expect(res.body.assignor.id).toBe(body.assignor.id);
    expect(res.body.payable.id).toBe(body.payable.id);
  });

  it('payable com assignor inexistente retorna 400', async () => {
    const p = {
      id: '2f4c9c3e-2d7e-4f3a-9a1b-5e7f9c2d1a3b',
      value: 10.5,
      emissionDate: new Date().toISOString(),
      assignorId: '3f1a0b2c-9d8e-4c7b-8a6d-5e4f3a2b1c0d',
    };
    const res = await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p)
      .expect(400);

    expect(res.body.errors?.[0]?.field).toBe('assignorId');
  });

  it('healthcheck responde 200', async () => {
    await request(app.getHttpServer()).get('/healthz').expect(200);
  });

  it('token inválido retorna 401', async () => {
    await request(app.getHttpServer())
      .get('/integrations/assignor/some-id')
      .set('Authorization', 'Bearer invalid.token.here')
      .expect(401);
  });

  it('escopo insuficiente retorna 403 (rota de usuários)', async () => {
    await request(app.getHttpServer())
      .post('/integrations/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ login: 'no-scope', password: '123', scopes: 'users:read' })
      .expect(403);
  });

  it('validação: email inválido em assignor retorna 400 no formato padronizado', async () => {
    const bad = {
      id: 'c1d2b3a4-1111-4aaa-8bbb-444455556666',
      document: '12345678901',
      email: 'not-an-email',
      phone: '+5511999999999',
      name: 'Empresa',
    };
    const res = await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(bad)
      .expect(400);

    expect(Array.isArray(res.body.errors)).toBe(true);
    const emailErr = res.body.errors.find((e: any) => e.field === 'email');
    expect(emailErr?.code).toBeDefined();
  });

  it('validação: atualizar payable com valor negativo retorna 400', async () => {
    const a = {
      id: '7d03cbbf-0b9b-4b67-8c1a-1e7f3b9c1a2b',
      document: '12345678909',
      email: 'a@example.com',
      phone: '+5511999999999',
      name: 'Empresa A',
    };
    await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a).expect(201);

    const p = {
      id: '11111111-2222-4aaa-8bbb-555555555555',
      value: 10.0,
      emissionDate: new Date().toISOString(),
      assignorId: a.id,
    };
    await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p).expect(201);

    await request(app.getHttpServer())
      .put(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: -1 })
      .expect(400);
  });

  it('unicidade: criar payable com mesmo id retorna conflito (409/400)', async () => {
    const a = {
      id: '0b6f3c7a-9e1d-4e2b-8123-aaaaaaaabbbb',
      document: '12345678999',
      email: 'unique@example.com',
      phone: '+5511999999999',
      name: 'Empresa Única',
    };
    await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a).expect(201);

    const p = {
      id: '99999999-8888-4aaa-8bbb-555555555555',
      value: 50.0,
      emissionDate: new Date().toISOString(),
      assignorId: a.id,
    };

    await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p).expect(201);

    const res = await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p);

    if (![409, 400].includes(res.status)) {
      throw new Error(`Esperado 409/400, recebido ${res.status}`);
    }
  });
});
