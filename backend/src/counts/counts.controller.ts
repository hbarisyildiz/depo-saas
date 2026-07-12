import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import {
  ListCountSessionsDto,
  StartCountSessionDto,
  UpsertCountEntryDto,
} from './dto/counts.dto';
import { CountsService } from './counts.service';

interface AuthedRequest {
  user: AuthenticatedUser;
}

@Controller('count-sessions')
@UseGuards(JwtAuthGuard)
export class CountsController {
  constructor(private readonly countsService: CountsService) {}

  @Post()
  start(@Req() request: AuthedRequest, @Body() dto: StartCountSessionDto) {
    return this.countsService.start(
      request.user.tenantId,
      request.user.userId,
      dto,
    );
  }

  @Get()
  list(@Req() request: AuthedRequest, @Query() query: ListCountSessionsDto) {
    return this.countsService.list(request.user.tenantId, query);
  }

  @Get(':id')
  detail(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.countsService.detail(request.user.tenantId, id);
  }

  @Put(':id/entries')
  upsertEntry(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertCountEntryDto,
  ) {
    return this.countsService.upsertEntry(request.user.tenantId, id, dto);
  }

  @Post(':id/complete')
  @HttpCode(200)
  complete(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.countsService.complete(
      request.user.tenantId,
      request.user.userId,
      id,
    );
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.countsService.cancel(request.user.tenantId, id);
  }
}
