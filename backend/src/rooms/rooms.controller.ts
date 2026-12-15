import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Auth } from '../auth/auth.decorators.js';
import { UserRole } from '../database/entities/user.entity.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { FilterRoomsDto } from './dto/filter-rooms.dto.js';
import { UpdateRoomDto, UpdateRoomStatusDto } from './dto/update-room.dto.js';
import { RoomsService } from './rooms.service.js';

// Inventario (RF-04). El estado operativo también lo cambia recepción.
@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Get()
  findAll(@Query() filters: FilterRoomsDto) {
    return this.rooms.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rooms.findOne(id);
  }

  @Post()
  @Auth(UserRole.ADMIN)
  create(@Body() dto: CreateRoomDto) {
    return this.rooms.create(dto);
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoomDto) {
    return this.rooms.update(id, dto);
  }

  @Patch(':id/status')
  @Auth(UserRole.ADMIN, UserRole.RECEPCIONISTA)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomStatusDto,
  ) {
    return this.rooms.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN)
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rooms.remove(id);
  }
}
