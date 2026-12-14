import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '../database/entities/reservation.entity.js';
import { Room } from '../database/entities/room.entity.js';
import { Season } from '../database/entities/season.entity.js';
import { RoomTypesModule } from '../room-types/room-types.module.js';
import { RoomsModule } from '../rooms/rooms.module.js';
import {
  AvailabilityController,
  ReservationsController,
} from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation, Room, Season]),
    RoomsModule,
    RoomTypesModule,
  ],
  controllers: [AvailabilityController, ReservationsController],
  providers: [ReservationsService],
  exports: [ReservationsService],
})
export class ReservationsModule {}
