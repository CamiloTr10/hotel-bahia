import { IsInt, IsOptional, Min } from 'class-validator';

export class SetStockDto {
  @IsInt()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minQuantity?: number;
}

export class ConsumptionDto {
  @IsInt()
  @Min(1)
  itemId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}
