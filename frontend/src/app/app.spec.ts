import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(App);
    await fixture.whenStable();
  });

  it('should create the app', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the router outlet', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('sin sesión muestra solo los enlaces públicos', () => {
    const texto = (fixture.nativeElement as HTMLElement).querySelector('nav')?.textContent ?? '';
    expect(texto).toContain('Habitaciones');
    expect(texto).toContain('Iniciar sesión');
    expect(texto).not.toContain('Panel');
    expect(texto).not.toContain('Recepción');
  });

  it('el pie muestra la versión y el commit que informa la API', async () => {
    http
      .expectOne((r) => r.url.endsWith('/version'))
      .flush({ version: '1.0.0', commit: 'abc1234' });
    await fixture.whenStable();
    const pie = (fixture.nativeElement as HTMLElement).querySelector('footer')?.textContent ?? '';
    expect(pie).toContain('v1.0.0');
    expect(pie).toContain('abc1234');
  });

  it('el menú móvil se abre y se cierra', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const boton = el.querySelector<HTMLButtonElement>('.barra__menu')!;
    boton.click();
    await fixture.whenStable();
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    boton.click();
    await fixture.whenStable();
    expect(boton.getAttribute('aria-expanded')).toBe('false');
  });
});
