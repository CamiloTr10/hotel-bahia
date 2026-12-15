import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Consumption,
  RoomStock,
  StockItem,
} from '../database/entities/stock.entity.js';
import { RoomsModule } from '../rooms/rooms.module.js';
import { StockController } from './stock.controller.js';
import { StockService } from './stock.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([StockItem, RoomStock, Consumption]),
    RoomsModule,
  ],
  controllers: [StockController],
  providers: [StockService],
  exports: [StockService],
})
export class StockModule {}
