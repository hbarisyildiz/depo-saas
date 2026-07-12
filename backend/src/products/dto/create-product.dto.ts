import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import type { ProductRfidPolicy } from '../product.entity';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 64)
  productCode: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @IsOptional()
  @IsString()
  @Length(1, 64)
  barcode?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  category?: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 30)
  unit: string;

  @IsOptional()
  @IsIn(['none', 'optional', 'required'])
  rfidPolicy?: ProductRfidPolicy;
}
