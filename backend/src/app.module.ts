import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { CountsModule } from './counts/counts.module';
import { CountEntry } from './counts/count-entry.entity';
import { CountSession } from './counts/count-session.entity';
import { CustomerModule } from './customer/customer.module';
import { InventoryModule } from './inventory/inventory.module';
import { MovementsModule } from './movements/movements.module';
import { InventoryItem } from './movements/inventory.entity';
import { Movement } from './movements/movement.entity';
import { ProductsModule } from './products/products.module';
import { Product } from './products/product.entity';
import { Tenant } from './tenants/tenant.entity';
import { User } from './users/user.entity';

function validateEnv(config: Record<string, unknown>) {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !config[key]);
  if (missing.length) {
    throw new Error('Eksik zorunlu env degiskenleri: ' + missing.join(', '));
  }
  return config;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres' as const,
        // Runtime baglantisi depo_app roluyle kurulur (tablo sahibi degil -> RLS gecerli).
        url: configService.getOrThrow<string>('DATABASE_URL'),
        entities: [
          Tenant,
          User,
          Product,
          Movement,
          InventoryItem,
          CountSession,
          CountEntry,
        ],
        synchronize: false,
        logging: ['error'] as const,
      }),
    }),
    AuthModule,
    ProductsModule,
    MovementsModule,
    InventoryModule,
    CustomerModule,
    CountsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
