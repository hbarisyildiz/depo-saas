import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

interface AuthedRequest {
  user: AuthenticatedUser;
}

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@Req() request: AuthedRequest, @Query() query: ListProductsDto) {
    return this.productsService.list(request.user.tenantId, query);
  }

  @Get(':id')
  findOne(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.productsService.findOne(request.user.tenantId, id);
  }

  @Post()
  @Roles('owner')
  create(@Req() request: AuthedRequest, @Body() dto: CreateProductDto) {
    return this.productsService.create(request.user.tenantId, dto);
  }

  @Patch(':id')
  @Roles('owner')
  update(
    @Req() request: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(request.user.tenantId, id, dto);
  }
}
