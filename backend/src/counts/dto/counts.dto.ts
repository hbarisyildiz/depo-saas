import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Max,
  Min,
} from 'class-validator';

export class StartCountSessionDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  locationLabel?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  note?: string;
}

export class ListCountSessionsDto {
  @IsOptional()
  @IsIn(['all', 'open', 'completed', 'cancelled'])
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class UpsertCountEntryDto {
  @IsUUID()
  productId: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  countedQuantity: number;
}
