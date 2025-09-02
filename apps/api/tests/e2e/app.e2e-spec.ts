import { INestApplication, ValidationPipe, BadRequestException } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { AppModule } from '../../src/app.module'
import request from 'supertest'
import { PrismaService } from '../../src/prisma/prisma.service'
import helmet from 'helmet'
import { json, urlencoded } from 'express'
import { ValidationError } from 'class-validator'

function formatErrors(errors: ValidationError[], parent = ''): any[] {
  const out: any[] = []
  for (const e of errors) {
    const field = parent ? `${parent}.${e.property}` : e.property
    if (e.constraints) {
      for (const [code, message] of Object.entries(e.constraints)) {
        out.push({ field, code, message })
      }
    }
    if (e.children && e.children.length) {
      out.push(...formatErrors(e.children, field))
    }
  }
  return out
}

describe('E2E', () => {
  let app: INestApplication
  let prisma: PrismaService
  let token: string

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleRef.createNestApplication()
    app.use(helmet())
    app.enableCors({ origin: true, credentials: true })
    app.use(json({ limit: '5mb' }))
    app.use(urlencoded({ extended: true, limit: '5mb' }))
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (validationErrors: ValidationError[] = []) => {
        const errors = formatErrors(validationErrors)
        return new BadRequestException({ errors })
      },
    }))
    prisma = app.get(PrismaService)
    await app.init()

    await prisma.user.upsert({
      where: { login: 'aprovame' },
      update: { scopes: 'assignor:read,assignor:write,payable:read,payable:write' },
      create: { login: 'aprovame', password: 'aprovame', scopes: 'assignor:read,assignor:write,payable:read,payable:write' }
    })

    const auth = await request(app.getHttpServer())
      .post('/integrations/auth')
      .send({ login: 'aprovame', password: 'aprovame' })
      .expect(200)
    token = auth.body.access_token
  })

  beforeEach(async () => {
    await prisma.payable.deleteMany()
    await prisma.assignor.deleteMany()
  })

  afterAll(async () => {
    await app.close()
  })

  it('rota protegida sem token retorna 401', async () => {
    await request(app.getHttpServer()).get('/integrations/assignor/some-id').expect(401)
  })

  it('assignor CRUD', async () => {
    const a = {
      id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10',
      document: '12345678901',
      email: 'cedente@example.com',
      phone: '+5511999999999',
      name: 'Empresa XYZ'
    }
    const created = await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a)
      .expect(201)
    expect(created.body.id).toBe(a.id)

    const got = await request(app.getHttpServer())
      .get(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(got.body.email).toBe(a.email)

    const upd = await request(app.getHttpServer())
      .put(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Empresa XYZ Nova' })
      .expect(200)
    expect(upd.body.name).toBe('Empresa XYZ Nova')

    await request(app.getHttpServer())
      .delete(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    await request(app.getHttpServer())
      .get(`/integrations/assignor/${a.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })

  it('payable CRUD direto', async () => {
    const a = {
      id: 'b1a6e5f9-5a2c-4c87-9a5d-41f9f8a5b9a1',
      document: '12345678902',
      email: 'a2@example.com',
      phone: '+5511888888888',
      name: 'Outra SA'
    }
    await request(app.getHttpServer())
      .post('/integrations/assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(a)
      .expect(201)

    const p = {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      value: 123.45,
      emissionDate: '2025-09-02T00:33:41.202Z',
      assignorId: a.id
    }
    await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p)
      .expect(201)

    const got = await request(app.getHttpServer())
      .get(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(got.body.assignorId).toBe(a.id)

    const upd = await request(app.getHttpServer())
      .put(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: 199.99 })
      .expect(200)
    expect(Number(upd.body.value)).toBeCloseTo(199.99, 2)

    await request(app.getHttpServer())
      .delete(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    await request(app.getHttpServer())
      .get(`/integrations/payable/${p.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })

  it('payable with-assignor integrado', async () => {
    const body = {
      payable: {
        id: '4f6b9c3a-2d7e-4f3a-9a1b-5e7f9c2d1a3b',
        value: 250.5,
        emissionDate: '2025-09-02T00:33:41.202Z'
      },
      assignor: {
        id: 'c6d6d3f5-3e51-4f2e-9e8d-9f0a1b2c3d4e',
        document: '12345678903',
        email: 'novo@example.com',
        phone: '+5511777777777',
        name: 'Nova Ltda'
      }
    }
    const res = await request(app.getHttpServer())
      .post('/integrations/payable/with-assignor')
      .set('Authorization', `Bearer ${token}`)
      .send(body)
      .expect(201)
    expect(res.body.assignor.id).toBe(body.assignor.id)
    expect(res.body.payable.id).toBe(body.payable.id)
  })

  it('payable com assignor inexistente retorna 400', async () => {
    const p = {
      id: '11111111-1111-4111-8111-111111111111',
      value: 10.5,
      emissionDate: '2025-09-02T00:33:41.202Z',
      assignorId: '99999999-9999-4999-8999-999999999999'
    }
    const res = await request(app.getHttpServer())
      .post('/integrations/payable')
      .set('Authorization', `Bearer ${token}`)
      .send(p)
      .expect(400)
    expect(res.body.errors[0].field).toBe('assignorId')
  })
})
