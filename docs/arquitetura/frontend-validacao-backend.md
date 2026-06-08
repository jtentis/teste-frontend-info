# Frontend de Validacao do Backend

## Objetivo

Construir um frontend Angular simples, util e rapido para validar manualmente todas as funcoes relevantes do backend `teste-backend-info`, incluindo autenticacao, CRUDs principais e evidencias operacionais de Redis, MongoDB e RabbitMQ.

## Direcao

- Angular standalone components
- Tailwind CSS
- Layout administrativo sobrio, neutro, sem glow, sem degradês fortes
- Foco em produtividade de teste, nao em marketing

## Modulos

- `Auth`: login, persistencia JWT, logout, redirecionamento
- `Overview`: health, usuario ativo, ultimas requisicoes, resumo operacional
- `Vehicles`: CRUD completo com filtros e evidencias de invalidacao/cache/eventos
- `Brands`: CRUD enxuto
- `Vehicle Models`: CRUD enxuto com vinculo a marcas
- `Users`: listagem, criacao, edicao e detalhe
- `Infra`: paineis para cache Redis, auditoria Mongo e eventos RabbitMQ
- `Request Lab`: disparo manual de requisicoes autenticadas

## Contrato esperado com backend

Endpoints existentes:

- `POST /auth/login`
- `GET /health`
- `GET/POST/PATCH/DELETE` de `brands`, `vehicle-models`, `vehicles`
- `GET/POST/PATCH` de `users`

Endpoints auxiliares esperados para observabilidade:

- `GET /debug/cache`
- `POST /debug/cache/clear`
- `GET /debug/audit`
- `GET /debug/events`

Se os endpoints debug ainda nao existirem, o frontend deve sinalizar indisponibilidade sem quebrar a navegacao.

## Comportamento

- Interceptor injeta bearer token
- Erros 401 limpam sessao e redirecionam para login
- Mutacoes refazem consultas afetadas
- Toasts exibem sucesso/erro
- Request Lab mostra payload, status, headers e resposta
- Infra mostra evidencias recentes de cache, auditoria e eventos

## Etapas

1. Base do projeto, shell, tema, rotas, auth basica
2. Infra comum: API client, interceptor, toasts, request log, servicos debug
3. CRUD de veiculos e overview
4. CRUD de marcas, modelos e usuarios
5. Request Lab, acabamento, docs e verificacao
