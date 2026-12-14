import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { JwtService } from '@nestjs/jwt';
import { UserRole } from '../database/entities/user.entity.js';
import { AuthGuard } from './auth.guard.js';

function contexto(authorization?: string) {
  const req: Record<string, unknown> = { headers: { authorization } };
  return {
    req,
    ctx: {
      switchToHttp: () => ({ getRequest: () => req }),
      getHandler: () => undefined,
      getClass: () => undefined,
    } as unknown as ExecutionContext,
  };
}

function guard(roles: UserRole[] | undefined, verify: () => Promise<unknown>) {
  return new AuthGuard(
    { verifyAsync: vi.fn(verify) } as unknown as JwtService,
    { getAllAndOverride: () => roles } as unknown as Reflector,
  );
}

describe('AuthGuard', () => {
  const admin = { sub: 1, role: UserRole.ADMIN };

  it('sin header Bearer responde 401', async () => {
    const g = guard(undefined, () => Promise.resolve(admin));
    await expect(g.canActivate(contexto().ctx)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(g.canActivate(contexto('Basic x').ctx)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('token inválido responde 401', async () => {
    const g = guard(undefined, () => Promise.reject(new Error('expirado')));
    await expect(
      g.canActivate(contexto('Bearer abc').ctx),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('deja pasar y guarda el usuario en la petición', async () => {
    const { req, ctx } = contexto('Bearer abc');
    await expect(
      guard([UserRole.ADMIN], () => Promise.resolve(admin)).canActivate(ctx),
    ).resolves.toBe(true);
    expect(req.user).toBe(admin);
  });

  it('rol que no está en la lista responde 403', async () => {
    const g = guard([UserRole.RECEPCIONISTA], () => Promise.resolve(admin));
    await expect(
      g.canActivate(contexto('Bearer abc').ctx),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
