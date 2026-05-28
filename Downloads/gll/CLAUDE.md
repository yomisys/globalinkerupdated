# GlobalLinkers Platform

## Project overview
Production-grade, modular, multi-tenant platform for Global Linkers Ltd. (GLL) — a Nigerian HR consulting firm.
Serves three audiences: HR Services Marketplace, LinkedIn-style Professional Network (LoveWorld Nations / Christ Embassy community), and a Learning & Training Hub.

## Tech stack
- Backend: FastAPI (Python 3.12), PostgreSQL 16, Redis 7, Celery 5
- Frontend: React 18 + TypeScript + Vite, Tailwind CSS v3 + shadcn/ui
- Auth: FastAPI-Users + JWT + OAuth2
- Payments: Paystack (Nigeria) + Stripe (international)
- Storage: MinIO (dev) / AWS S3 (prod)
- Containerization: Docker + Docker Compose

## Common commands
```bash
# Start full stack
docker compose up -d

# Backend only (dev)
cd backend && uvicorn gateway.main:app --reload

# Run backend tests
cd backend && pytest

# Frontend dev
cd frontend/web && npm run dev

# Migrations
cd backend && alembic upgrade head
```

## Architecture
Nine independently-deployable modules under `backend/modules/`:
1. `auth_module` — Authentication & Identity
2. `profiles_module` — User Profiles & Network
3. `jobs_module` — Jobs & Recruitment
4. `hr_services_module` — HR Services Marketplace
5. `community_module` — LoveWorld Nations Feed
6. `learning_module` — Learning & Training Platform
7. `messaging_module` — Direct Messaging
8. `analytics_module` — Analytics & Reporting
9. `admin_module` — Super Admin Dashboard

Modules communicate via internal events (Redis pub/sub). Shared kernel in `backend/core/`.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
- Author a backlog-ready spec/issue → invoke /spec
