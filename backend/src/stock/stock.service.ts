import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Reservation,
  ReservationStatus,
} from '../database/entities/reservation.entity.js';
import {
  Consumption,
  RoomStock,
  StockItem,
  StockKind,
} from '../database/entities/stock.entity.js';
import { RoomsService } from '../rooms/rooms.service.js';
import { ConsumptionDto, SetStockDto } from './dto/stock.dto.js';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(StockItem) private readonly items: Repository<StockItem>,
    @InjectRepository(RoomStock) private readonly stock: Repository<RoomStock>,
    @InjectRepository(Consumption)
    private readonly consumptions: Repository<Consumption>,
    private readonly rooms: RoomsService,
  ) {}

  findItems() {
    return this.items.find({ order: { kind: 'ASC', name: 'ASC' } });
  }

  async roomStock(roomId: number) {
    await this.rooms.findOne(roomId);
    const filas = await this.stock.find({
      where: { roomId },
      relations: { item: true },
      order: { itemId: 'ASC' },
    });
    return filas.map((f) => ({ ...f, low: f.quantity <= f.minQuantity }));
  }

  async setStock(roomId: number, itemId: number, dto: SetStockDto) {
    await this.rooms.findOne(roomId);
    if (!(await this.items.existsBy({ id: itemId }))) {
      throw new NotFoundException(`No existe el artículo ${itemId}`);
    }
    const actual = await this.stock.findOneBy({ roomId, itemId });
    await this.stock.save({
      roomId,
      itemId,
      quantity: dto.quantity,
      minQuantity: dto.minQuantity ?? actual?.minQuantity ?? 0,
    });
    return this.roomStock(roomId);
  }

  /** RF-05: existencias en el mínimo o por debajo. */
  alerts() {
    return this.stock
      .createQueryBuilder('s')
      .innerJoinAndSelect('s.item', 'i')
      .innerJoin('rooms', 'r', 'r.id = s.room_id')
      .addSelect('r.number', 'roomNumber')
      .where('s.quantity <= s.min_quantity')
      .orderBy('r.number')
      .getRawAndEntities()
      .then(
        ({
          entities,
          raw,
        }: {
          entities: RoomStock[];
          raw: { roomNumber: string }[];
        }) => entities.map((e, i) => ({ ...e, roomNumber: raw[i].roomNumber })),
      );
  }

  /**
   * RF-05: consumo del minibar. Descuenta la existencia y lo carga a la cuenta,
   * todo en una transacción con la fila bloqueada para no vender lo que no hay.
   */
  async consume(reservationId: number, dto: ConsumptionDto) {
    return this.stock.manager.transaction(async (m) => {
      const reserva = await m.findOneBy(Reservation, { id: reservationId });
      if (!reserva) {
        throw new NotFoundException(`No existe la reserva ${reservationId}`);
      }
      if (reserva.status !== ReservationStatus.EN_CURSO) {
        throw new ConflictException(
          'Solo se cargan consumos a una reserva en curso',
        );
      }
      const item = await m.findOneBy(StockItem, { id: dto.itemId });
      if (!item)
        throw new NotFoundException(`No existe el artículo ${dto.itemId}`);
      if (item.kind !== StockKind.MINIBAR) {
        throw new BadRequestException('Solo se cobran artículos del minibar');
      }
      const fila = await m
        .getRepository(RoomStock)
        .createQueryBuilder('s')
        .setLock('pessimistic_write')
        .where('s.room_id = :room AND s.item_id = :item', {
          room: reserva.roomId,
          item: item.id,
        })
        .getOne();
      if (!fila || fila.quantity < dto.quantity) {
        throw new ConflictException(
          `No hay suficientes "${item.name}" en la habitación (quedan ${fila?.quantity ?? 0})`,
        );
      }
      await m.update(
        RoomStock,
        { roomId: fila.roomId, itemId: fila.itemId },
        { quantity: fila.quantity - dto.quantity },
      );
      return m.save(
        m.create(Consumption, {
          reservationId,
          roomId: reserva.roomId,
          itemId: item.id,
          quantity: dto.quantity,
          unitPrice: item.price,
        }),
      );
    });
  }

  consumptionsOf(reservationId: number) {
    return this.consumptions.find({
      where: { reservationId },
      relations: { item: true },
      order: { createdAt: 'ASC' },
    });
  }
}
