import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { PG_UNIQUE_VIOLATION, rethrowAsConflict } from '../common/db-errors.js';
import { User, UserRole } from '../database/entities/user.entity.js';
import type { AuthUser } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginDto) {
    const user = await this.users.findOne({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });
    // mismo mensaje si no existe o si la clave está mal, para no revelar correos
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return this.session(user);
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.existsBy({ email })) {
      throw new ConflictException('Ya existe una cuenta con ese correo');
    }
    try {
      const user = await this.users.save(
        this.users.create({
          name: dto.name.trim(),
          email,
          role: UserRole.HUESPED,
          passwordHash: await bcrypt.hash(dto.password, 10),
        }),
      );
      return this.session(user);
    } catch (err) {
      rethrowAsConflict(err, {
        [PG_UNIQUE_VIOLATION]: 'Ya existe una cuenta con ese correo',
      });
    }
  }

  private async session(user: Pick<User, 'id' | 'email' | 'name' | 'role'>) {
    const payload: AuthUser = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}
