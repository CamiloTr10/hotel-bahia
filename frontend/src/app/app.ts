import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { ApiService } from './core/services/api.service';

interface Version {
  version: string;
  commit: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly menuAbierto = signal(false);
  readonly version = signal<Version | null>(null);

  ngOnInit(): void {
    // Si la API no responde el pie simplemente no muestra la versión
    this.api.get<Version>('version').subscribe({
      next: (v) => this.version.set(v),
      error: () => this.version.set(null),
    });
  }

  alternarMenu(): void {
    this.menuAbierto.update((a) => !a);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  salir(): void {
    this.cerrarMenu();
    this.auth.logout();
  }
}
