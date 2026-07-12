import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ListMovementsDto } from './dto/list-movements.dto';
import { MovementsService } from './movements.service';

interface AuthedRequest {
  user: AuthenticatedUser;
}

// Hareket yazma gunluk operasyondur: owner ve member ayni yetkiye sahiptir (kontrat).
@Controller('movements')
@UseGuards(JwtAuthGuard)
export class MovementsController {
  constructor(private readonly movementsService: MovementsService) {}

  @Post()
  create(@Req() request: AuthedRequest, @Body() dto: CreateMovementDto) {
    return this.movementsService.create(
      request.user.tenantId,
      request.user.userId,
      dto,
    );
  }

  @Get()
  list(@Req() request: AuthedRequest, @Query() query: ListMovementsDto) {
    return this.movementsService.list(request.user.tenantId, query);
  }
}
