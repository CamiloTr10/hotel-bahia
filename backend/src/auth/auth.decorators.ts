import {
  applyDecorators,
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import type { UserRole } from '../database/entities/user.entity.js';
import { AuthGuard } from './auth.guard.js';
import { type AuthUser, ROLES_KEY } from './auth.types.js';

/** Exige token. Si se pasan roles, solo esos pueden entrar. */
export const Auth = (...roles: UserRole[]) =>
  applyDecorators(SetMetadata(ROLES_KEY, roles), UseGuards(AuthGuard));

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<{ user: AuthUser }>().user,
);
