import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { ListStockSummaryDto } from './dto/list-stock-summary.dto';
import { StockSummaryService } from './stock-summary.service';

interface AuthedRequest {
  user: AuthenticatedUser;
}

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly stockSummaryService: StockSummaryService) {}

  @Get('stock-summary')
  stockSummary(
    @Req() request: AuthedRequest,
    @Query() query: ListStockSummaryDto,
  ) {
    return this.stockSummaryService.list(request.user.tenantId, query);
  }

  @Get('stock-summary/:productId')
  stockSummaryDetail(
    @Req() request: AuthedRequest,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.stockSummaryService.detail(request.user.tenantId, productId);
  }
}
