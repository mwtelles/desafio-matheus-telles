import { Module } from '@nestjs/common'
import { IntegrationsController } from './integrations.controller'
import { AssignorsModule } from '../assignors/assignors.module'
import { PayablesModule } from '../payables/payables.module'

@Module({
  imports: [AssignorsModule, PayablesModule],
  controllers: [IntegrationsController],
  providers: [],
})
export class IntegrationsModule {}
