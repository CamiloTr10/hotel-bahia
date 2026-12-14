import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { Auth } from '../auth/auth.decorators.js';
import { UserRole } from '../database/entities/user.entity.js';
import { ConsumptionDto, SetStockDto } from './dto/stock.dto.js';
import { StockService } from './stock.service.js';

const PERSONAL = [UserRole.ADMIN, UserRole.RECEPCIONISTA];

// Dotación y minibar (RF-05), solo personal del hotel
@Controller()
@Auth(...PERSONAL)
export class StockController {
  constructor(private readonly stock: StockService) {}

  @Get('stock/items')
  items() {
    return this.stock.findItems();
  }

  @Get('stock/alerts')
  alerts() {
    return this.stock.alerts();
  }

  @Get('rooms/:id/stock')
  roomStock(@Param('id', ParseIntPipe) id: number) {
    return this.stock.roomStock(id);
  }

  @Put('rooms/:id/stock/:itemId')
  setStock(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: SetStockDto,
  ) {
    return this.stock.setStock(id, itemId, dto);
  }

  @Get('reservations/:id/consumptions')
  consumptions(@Param('id', ParseIntPipe) id: number) {
    return this.stock.consumptionsOf(id);
  }

  @Post('reservations/:id/consumptions')
  consume(@Param('id', ParseIntPipe) id: number, @Body() dto: ConsumptionDto) {
    return this.stock.consume(id, dto);
  }
}
