import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe, BadRequestException } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { ValidationError } from 'class-validator'
import helmet from 'helmet'
import { json, urlencoded } from 'express'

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

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(helmet())
  app.enableCors({ origin: true, credentials: true })
  app.use(json({ limit: '20mb' }))
  app.use(urlencoded({ extended: true, limit: '20mb' }))
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (validationErrors: ValidationError[] = []) => {
      const errors = formatErrors(validationErrors)
      return new BadRequestException({ errors })
    },
  }))
  const config = new DocumentBuilder()
    .setTitle('Bankme Integrations API')
    .setDescription('API do desafio')
    .setContact('Matheus Telles', 'https://www.linkedin.com/in/mwtelles/', 'business.mwtelles@gmail.com')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('/docs', app, document)
  const port = process.env.PORT || 5029
  await app.listen(port as number)
}
bootstrap()
