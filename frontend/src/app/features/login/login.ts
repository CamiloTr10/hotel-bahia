import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { mensajeDeError } from '../../core/errors';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly modo = signal<'entrar' | 'registro'>('entrar');
  readonly enviando = signal(false);
  readonly error = signal('');

  name = '';
  email = '';
  password = '';

  enviar(): void {
    this.error.set('');
    this.enviando.set(true);
    const peticion =
      this.modo() === 'entrar'
        ? this.auth.login(this.email, this.password)
        : this.auth.register(this.name, this.email, this.password);
    peticion.subscribe({
      next: ({ user }) => {
        const volver = this.route.snapshot.queryParamMap.get('volver');
        const inicio =
          user.role === 'ADMIN'
            ? '/panel'
            : user.role === 'RECEPCIONISTA'
              ? '/recepcion'
              : '/reservar';
        void this.router.navigateByUrl(volver ?? inicio);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDeError(err));
        this.enviando.set(false);
      },
    });
  }
}
