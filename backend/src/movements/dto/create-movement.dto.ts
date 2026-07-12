import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { MovementType } from '../movement.entity';

export class CreateMovementDto {
  @IsUUID()
  productId: string;

  @IsIn(['in', 'out'])
  type: MovementType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  locationLabel?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  note?: string;

  @IsOptional()
  @IsISO8601()
  occurredAt?: string;
}
