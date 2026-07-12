import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MovementsService } from '../movements/movements.service';
import { CountsController } from './counts.controller';
import { CountsService } from './counts.service';

@Module({
  imports: [AuthModule],
  controllers: [CountsController],
  providers: [CountsService, MovementsService],
})
export class CountsModule {}
