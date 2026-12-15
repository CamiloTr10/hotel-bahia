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
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';
import { RoomTypesService } from './room-types.service.js';

// Consultar es público; crear, editar y borrar solo el administrador
@Controller('room-types')
export class RoomTypesController {
  constructor(private readonly roomTypes: RoomTypesService) {}

  @Get()
  findAll(@Query() filters: FilterRoomTypesDto) {
    return this.roomTypes.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roomTypes.findOne(id);
  }

  @Post()
  @Auth(UserRole.ADMIN)
  create(@Body() dto: CreateRoomTypeDto) {
    return this.roomTypes.create(dto);
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomTypeDto,
  ) {
    return this.roomTypes.update(id, dto);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN)
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roomTypes.remove(id);
  }
}
