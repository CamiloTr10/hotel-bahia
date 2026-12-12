import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { RoomTypesModule } from './room-types/room-types.module.js';
import { RoomsModule } from './rooms/rooms.module.js';

@Module({
  imports: [DatabaseModule, HealthModule, RoomTypesModule, RoomsModule],
})
export class AppModule {}
