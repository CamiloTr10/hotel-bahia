import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { RoomTypesModule } from './room-types/room-types.module.js';
import { RoomsModule } from './rooms/rooms.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    HealthModule,
    RoomTypesModule,
    RoomsModule,
    ReservationsModule,
  ],
})
export class AppModule {}
