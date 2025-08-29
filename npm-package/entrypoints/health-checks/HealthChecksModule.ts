import { Module } from '@nestjs/common';
import { DependencyConfigModule } from '../../configuration/DependencyConfigModule';
import { HealthChecksController } from './HealthChecksController';

@Module({
  imports: [DependencyConfigModule],
  controllers: [HealthChecksController]
})
export class HealthChecksModule {}
