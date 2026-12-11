import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';
import { RoomTypesService } from './room-types.service.js';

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
}
