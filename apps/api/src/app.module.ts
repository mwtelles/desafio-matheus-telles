import { Module } from '@nestjs/common'
import { IntegrationsModule } from './integrations/integrations.module'
import { AssignorsModule } from './assignors/assignors.module'
import { PayablesModule } from './payables/payables.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { APP_GUARD } from '@nestjs/core'
import { JwtAuthGuard } from './auth/jwt-auth.guard'
import { BatchModule } from './batch/batch.module'
import { HealthModule } from './health/health.module'

@Module({
  imports: [AuthModule, UsersModule, IntegrationsModule, AssignorsModule, PayablesModule, BatchModule, HealthModule],
  providers: [{ provide: APP_GUARD, useExisting: JwtAuthGuard }],
})
export class AppModule {}
