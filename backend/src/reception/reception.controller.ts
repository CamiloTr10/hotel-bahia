import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { Auth, CurrentUser } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth.types.js';
import { UserRole } from '../database/entities/user.entity.js';
import { cuentaPdf } from './account-pdf.js';
import { ChangeRoomDto } from './dto/change-room.dto.js';
import { ReceptionService } from './reception.service.js';

const PERSONAL = [UserRole.ADMIN, UserRole.RECEPCIONISTA];

@Controller('reservations/:id')
export class ReceptionController {
  constructor(private readonly reception: ReceptionService) {}

  @Post('check-in')
  @HttpCode(200)
  @Auth(...PERSONAL)
  checkIn(@Param('id', ParseIntPipe) id: number) {
    return this.reception.checkIn(id);
  }

  @Post('check-out')
  @HttpCode(200)
  @Auth(...PERSONAL)
  checkOut(@Param('id', ParseIntPipe) id: number) {
    return this.reception.checkOut(id);
  }

  @Post('change-room')
  @HttpCode(200)
  @Auth(...PERSONAL)
  changeRoom(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeRoomDto,
  ) {
    return this.reception.changeRoom(id, dto.roomId);
  }

  // El huésped puede ver su propia cuenta
  @Get('account')
  @Auth()
  account(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reception.account(id, user);
  }

  @Get('account.pdf')
  @Auth()
  async accountPdf(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Res() res: Response,
  ) {
    const cuenta = await this.reception.account(id, user);
    const pdf = await cuentaPdf(cuenta);
    res
      .set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="cuenta-${cuenta.reservation.code}.pdf"`,
      })
      .send(pdf);
  }
}
