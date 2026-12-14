import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../services/api.service';

export type Role = 'ADMIN' | 'RECEPCIONISTA' | 'HUESPED';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

interface Session {
  accessToken: string;
  user: SessionUser;
}

const KEY = 'hb-session';

// Sesión guardada en localStorage para no perderla al recargar
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(leer());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly isStaff = computed(() => {
    const role = this.user()?.role;
    return role === 'ADMIN' || role === 'RECEPCIONISTA';
  });

  get token(): string | null {
    return this.session()?.accessToken ?? null;
  }

  login(email: string, password: string): Observable<Session> {
    return this.api
      .post<Session>('auth/login', { email, password })
      .pipe(tap((s) => this.guardar(s)));
  }

  register(name: string, email: string, password: string): Observable<Session> {
    return this.api
      .post<Session>('auth/register', { name, email, password })
      .pipe(tap((s) => this.guardar(s)));
  }

  logout(): void {
    localStorage.removeItem(KEY);
    this.session.set(null);
    void this.router.navigate(['/login']);
  }

  private guardar(s: Session): void {
    localStorage.setItem(KEY, JSON.stringify(s));
    this.session.set(s);
  }
}

function leer(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
  } catch {
    return null;
  }
}
