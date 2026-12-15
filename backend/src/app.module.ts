import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { OpsModule } from './ops/ops.module.js';
import { ReceptionModule } from './reception/reception.module.js';
import { RoomTypesModule } from './room-types/room-types.module.js';
import { RoomsModule } from './rooms/rooms.module.js';
import { StockModule } from './stock/stock.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    HealthModule,
    OpsModule,
    RoomTypesModule,
    RoomsModule,
    ReservationsModule,
    StockModule,
    ReceptionModule,
    DashboardModule,
  ],
})
export class AppModule {}
