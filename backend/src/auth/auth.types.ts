import type { UserRole } from '../database/entities/user.entity.js';

export const ROLES_KEY = 'roles';

// Lo que va dentro del token y queda en req.user
export interface AuthUser {
  sub: number;
  email: string;
  name: string;
  role: UserRole;
}
