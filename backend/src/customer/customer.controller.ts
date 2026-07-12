import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { DashboardSummaryService } from './dashboard-summary.service';

interface AuthedRequest {
  user: AuthenticatedUser;
}

@Controller('customer')
@UseGuards(JwtAuthGuard)
export class CustomerController {
  constructor(
    private readonly dashboardSummaryService: DashboardSummaryService,
  ) {}

  @Get('dashboard-summary')
  dashboardSummary(@Req() request: AuthedRequest) {
    return this.dashboardSummaryService.summary(request.user.tenantId);
  }
}
