import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Auth, CurrentUser } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth.types.js';
import { UserRole } from '../database/entities/user.entity.js';
import {
  AvailabilityQueryDto,
  CalendarQueryDto,
} from './dto/availability-query.dto.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { FilterReservationsDto } from './dto/filter-reservations.dto.js';
import { ReservationsService } from './reservations.service.js';

const PERSONAL = [UserRole.ADMIN, UserRole.RECEPCIONISTA];

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly reservations: ReservationsService) {}

  // Público: el catálogo filtra por fechas con esto (RF-01 y RF-02)
  @Get()
  find(@Query() q: AvailabilityQueryDto) {
    return this.reservations.availability(q);
  }

  @Get('calendar')
  @Auth(...PERSONAL)
  calendar(@Query() q: CalendarQueryDto) {
    return this.reservations.calendar(q.month);
  }
}

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  @Post()
  @Auth()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReservationDto) {
    return this.reservations.create(user, dto);
  }

  @Get('mine')
  @Auth()
  mine(@CurrentUser() user: AuthUser) {
    return this.reservations.findMine(user);
  }

  @Get()
  @Auth(...PERSONAL)
  findAll(@Query() filters: FilterReservationsDto) {
    return this.reservations.findAll(filters);
  }

  @Get(':id')
  @Auth()
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reservations.findOne(id, user);
  }

  @Post(':id/confirm')
  @HttpCode(200)
  @Auth()
  confirm(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reservations.confirm(id, user);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Auth()
  cancel(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.reservations.cancel(id, user);
  }
}
