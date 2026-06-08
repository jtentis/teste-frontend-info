# Frontend de Validacao do Backend

Frontend Angular standalone para validar manualmente o backend `teste-backend-info`.

## O que cobre

- Login JWT em `POST /auth/login`
- Validacao de `GET /health`
- CRUD de `vehicles`, `brands`, `vehicle-models` e `users`
- Painel de infraestrutura para Redis, MongoDB e RabbitMQ
- Laboratorio de requisicoes autenticadas
- Registro visual das ultimas requisicoes

## Stack

- Angular standalone
- Tailwind CSS
- `HttpClient`
- Signals para estado local

## Executar

```bash
npm install
npm start
```

App padrao: `http://localhost:4200`

## Backend esperado

Base URL padrao no frontend:

```text
http://localhost:3000
```

Rotas principais:

- `POST /auth/login`
- `GET /health`
- `GET/POST/PATCH/DELETE /vehicles`
- `GET/POST/PATCH/DELETE /brands`
- `GET/POST/PATCH/DELETE /vehicle-models`
- `GET/POST/PATCH /users`

Rotas auxiliares esperadas para observabilidade:

- `GET /debug/cache`
- `POST /debug/cache/clear`
- `GET /debug/audit`
- `GET /debug/events`

## Build

```bash
npm run build
```
