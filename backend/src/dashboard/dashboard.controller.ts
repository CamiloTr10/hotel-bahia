import { Controller, Get } from '@nestjs/common';
import { Auth } from '../auth/auth.decorators.js';
import { UserRole } from '../database/entities/user.entity.js';
import { DashboardService } from './dashboard.service.js';

// Panel administrativo (RF-07)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  @Auth(UserRole.ADMIN)
  summary() {
    return this.dashboard.summary();
  }
}
