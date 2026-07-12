import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ListStockSummaryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['all', 'active', 'attention'])
  status?: 'all' | 'active' | 'attention';

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsIn(['all', 'tagged', 'manual', 'mixed'])
  rfid?: 'all' | 'tagged' | 'manual' | 'mixed';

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
