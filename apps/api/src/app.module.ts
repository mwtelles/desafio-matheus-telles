import { Module } from '@nestjs/common'
import { IntegrationsModule } from './integrations/integrations.module'
import { AssignorsModule } from './assignors/assignors.module'
import { PayablesModule } from './payables/payables.module'

@Module({
  imports: [IntegrationsModule, AssignorsModule, PayablesModule],
})
export class AppModule {}
