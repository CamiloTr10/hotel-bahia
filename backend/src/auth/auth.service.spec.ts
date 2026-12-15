import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { Repository } from 'typeorm';
import { pgError } from '../../test/utils/pg-error.js';
import { type User, UserRole } from '../database/entities/user.entity.js';
import { AuthService } from './auth.service.js';

function crear(repo: Partial<Repository<User>>) {
  const jwt = { signAsync: vi.fn().mockResolvedValue('token') };
  return new AuthService(
    repo as Repository<User>,
    jwt as unknown as JwtService,
  );
}

describe('AuthService', () => {
  it('login correcto devuelve token y usuario sin la clave', async () => {
    const passwordHash = await bcrypt.hash('clave', 4);
    const findOne = vi.fn().mockResolvedValue({
      id: 1,
      name: 'Admin',
      email: 'admin@hotel.test',
      role: UserRole.ADMIN,
      passwordHash,
    });
    const res = await crear({ findOne }).login({
      email: 'ADMIN@hotel.test',
      password: 'clave',
    });
    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: 'admin@hotel.test' } }),
    );
    expect(res.accessToken).toBe('token');
    expect(res.user).not.toHaveProperty('passwordHash');
  });

  it('usuario inexistente o clave mala responde 401', async () => {
    const passwordHash = await bcrypt.hash('clave', 4);
    await expect(
      crear({ findOne: vi.fn().mockResolvedValue(null) }).login({
        email: 'x@x.co',
        password: 'clave',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      crear({ findOne: vi.fn().mockResolvedValue({ passwordHash }) }).login({
        email: 'x@x.co',
        password: 'otra',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('registro crea siempre un huésped', async () => {
    const save = vi.fn((u: User) => Promise.resolve({ ...u, id: 9 }));
    const res = await crear({
      existsBy: vi.fn().mockResolvedValue(false),
      create: vi.fn((u) => u as User),
      save,
    }).register({ name: ' Ana ', email: 'Ana@Correo.co', password: '123456' });
    expect(save.mock.calls[0][0]).toMatchObject({
      name: 'Ana',
      email: 'ana@correo.co',
      role: UserRole.HUESPED,
    });
    expect(res.user.id).toBe(9);
  });

  it('correo repetido responde 409', async () => {
    await expect(
      crear({ existsBy: vi.fn().mockResolvedValue(true) }).register({
        name: 'Ana',
        email: 'a@a.co',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(
      crear({
        existsBy: vi.fn().mockResolvedValue(false),
        create: vi.fn((u) => u as User),
        save: vi.fn().mockRejectedValue(pgError('23505')),
      }).register({ name: 'Ana', email: 'a@a.co', password: '123456' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
