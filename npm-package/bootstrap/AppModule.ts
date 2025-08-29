import { Module } from '@nestjs/common';
import { HealthChecksModule } from '../entrypoints/health-checks/HealthChecksModule';
import { DependencyConfigModule } from '../configuration/DependencyConfigModule';

@Module({
  imports: [HealthChecksModule, DependencyConfigModule]
})
export class AppModule {}
