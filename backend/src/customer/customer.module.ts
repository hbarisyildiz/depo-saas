import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CustomerController } from './customer.controller';
import { DashboardSummaryService } from './dashboard-summary.service';

@Module({
  imports: [AuthModule],
  controllers: [CustomerController],
  providers: [DashboardSummaryService],
})
export class CustomerModule {}
