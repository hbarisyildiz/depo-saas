import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { TenantDbService } from '../database/tenant-db.service';
import { Tenant } from '../tenants/tenant.entity';
import { User } from '../users/user.entity';
import { AuthenticatedUser, JwtPayload } from './jwt.strategy';
import { LoginDto } from './dto/login.dto';

export interface LoginResult {
  accessToken: string;
  user: { id: string; email: string; fullName: string; role: string };
  tenant: { id: string; slug: string; name: string; plan: string };
}

@Injectable()
export class AuthService {
  constructor(
    // tenants tablosunda RLS yok (platform verisi, depo_app salt-okur);
    // login'de slug -> tenant cozumu bu yuzden dogrudan repository ile yapilabilir.
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantDb: TenantDbService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResult> {
    const tenant = await this.tenantRepository.findOne({
      where: { slug: dto.tenantSlug.trim().toLowerCase() },
    });

    if (!tenant || tenant.status !== 'active') {
      throw new UnauthorizedException('Gecersiz giris bilgileri.');
    }

    const user = await this.tenantDb.run(tenant.id, (manager) =>
      manager.getRepository(User).findOne({
        where: { tenantId: tenant.id, email: dto.email.trim().toLowerCase() },
      }),
    );

    const passwordOk = user
      ? await bcrypt.compare(dto.password, user.passwordHash)
      : false;
    if (!user || user.status !== 'active' || !passwordOk) {
      throw new UnauthorizedException('Gecersiz giris bilgileri.');
    }

    const payload: JwtPayload = {
      sub: user.id,
      tenantId: tenant.id,
      role: user.role,
      email: user.email,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        plan: tenant.plan,
      },
    };
  }

  async getProfile(authUser: AuthenticatedUser) {
    const user = await this.tenantDb.run(authUser.tenantId, (manager) =>
      manager.getRepository(User).findOne({ where: { id: authUser.userId } }),
    );

    if (!user) {
      throw new UnauthorizedException();
    }

    const tenant = await this.tenantRepository.findOne({
      where: { id: authUser.tenantId },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      tenant: tenant
        ? {
            id: tenant.id,
            slug: tenant.slug,
            name: tenant.name,
            plan: tenant.plan,
          }
        : null,
    };
  }
}
