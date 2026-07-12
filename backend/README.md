# Depo SaaS Backend

NestJS + PostgreSQL + TypeORM. Faz 1 iskeleti — bkz. [docs/ROADMAP.md](../docs/ROADMAP.md).

## Temel kurallar

- Runtime baglantisi `depo_app` roluyle kurulur (tablo sahibi degil); tenant-scoped
  tablolarda `ENABLE + FORCE ROW LEVEL SECURITY` vardir.
- Tenant verisine dokunan her sorgu `TenantDbService.run(tenantId, ...)` uzerinden gider;
  bu, transaction icinde `set_config('app.tenant_id', ..., true)` set eder.
- `synchronize` kapali; sema yalnizca migration ile degisir. Yeni tabloda grant vermeyi unutma
  (ornek: `src/database/migrations/1752300000000-InitTenantsUsers.ts`).
- `JWT_SECRET` icin fallback yok; eksikse uygulama acilmaz.
- `tenants` tablosu platform verisidir: RLS yok, `depo_app` yalnizca SELECT alir
  (login'de slug -> tenant cozumu icin).

## Calistirma (dev)

```bash
# repo kokunde: Postgres
docker compose -f docker-compose.dev.yml up -d

# backend/ icinde
cp .env.example .env   # JWT_SECRET doldur
npm install
npm run migration:run
npm run seed:dev       # tenant=nova, sahip@nova.local / nova-demo-2026
npm run start:dev      # http://localhost:3001
```

## Endpoint'ler

- `GET /health` — servis + DB durumu
- `POST /auth/login` — `{ tenantSlug, email, password }` -> `{ accessToken, user, tenant }`
- `GET /auth/me` — Bearer token ile profil

## Scriptler

- `npm run migration:run | migration:revert | migration:show`
- `npm run seed:dev`
