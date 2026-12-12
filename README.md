# Hotel Bahía
Sistema de gestión hotelera con despliegue continuo. Proyecto final de Desarrollo de Software II, Univalle Tuluá.

## Equipo
- Camilo López (CamiloTr10) - 202459691: plataforma y backend base
- Yully Velandia (Yully05) - 202380766: frontend y reservas
- Nicolás González Bolaños (NicoNGB7) - 202459700: dotación, recepción y concurrencia

## Tecnologías
NestJS, TypeScript, TypeORM, PostgreSQL, Angular, Docker, GitHub Actions.

## Correr en local
Requisitos: Git, Node 22+ y Docker Desktop.
1. Copiar .env.example a .env
2. docker compose up -d db
3. En backend/: npm install, npm run migration:run, npm run seed, npm run start:dev
4. Probar http://localhost:3000/health

Más detalle: backend/README.md y docs/api.md

## Cómo trabajamos
Issue, rama propia, PR revisado por otro y Conventional Commits. Ver docs/contribuir.md

## Uso de IA
[Lo completamos luego]