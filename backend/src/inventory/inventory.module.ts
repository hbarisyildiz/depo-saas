import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { InventoryController } from './inventory.controller';
import { StockSummaryService } from './stock-summary.service';

@Module({
  imports: [AuthModule],
  controllers: [InventoryController],
  providers: [StockSummaryService],
})
export class InventoryModule {}
