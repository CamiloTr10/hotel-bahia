import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '../database/entities/reservation.entity.js';
import { ReservationsModule } from '../reservations/reservations.module.js';
import { RoomsModule } from '../rooms/rooms.module.js';
import { StockModule } from '../stock/stock.module.js';
import { ReceptionController } from './reception.controller.js';
import { ReceptionService } from './reception.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation]),
    ReservationsModule,
    RoomsModule,
    StockModule,
  ],
  controllers: [ReceptionController],
  providers: [ReceptionService],
})
export class ReceptionModule {}
