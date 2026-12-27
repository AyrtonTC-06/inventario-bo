# Inventario BO

Backoffice (React + TypeScript + Vite) del sistema de inventario basado en microservicios
(Spring Boot, Spring Cloud Gateway, Eureka, RabbitMQ, PostgreSQL, MongoDB).

Basado en el frontend de [ProyectoInventarioTM](https://github.com/Estelaa9/ProyectoInventarioTM),
desarrollado junto a Estelaa9, adaptado para consumir el API Gateway con autenticación JWT.

## Desarrollo

```bash
npm install
npm run dev
```

Requiere el backend levantado: en desarrollo, Vite redirige `/api` al API Gateway
(`http://localhost:8080`), así que no hace falta configurar CORS.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173` |
| `npm run typecheck` | Revisa los tipos con TypeScript (`tsc --noEmit`) |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run preview` | Sirve el build localmente |
