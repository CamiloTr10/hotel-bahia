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
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';
import { RoomTypesService } from './room-types.service.js';

// Las rutas de escritura quedan para el rol Administrador cuando llegue el login (RF-08)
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
  create(@Body() dto: CreateRoomTypeDto) {
    return this.roomTypes.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomTypeDto,
  ) {
    return this.roomTypes.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roomTypes.remove(id);
  }
}
