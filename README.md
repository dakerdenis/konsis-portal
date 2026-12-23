# KONSiS Group — Private B2B Portal

![CI](https://github.com/dakerdenis/konsis-portal/actions/workflows/ci.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2_LTS-092E20?logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

A closed service-catalog portal for **KONSiS Group**, a Baku company that has organized business events since 2006 and provides AV equipment rental, stage production, exhibition stands and translation services. Managers run the full catalog in one place; each B2B client signs in and sees only the services and prices assigned to them.

Designed and built solo, from architecture to deployment, at [DAKER Studio](https://daker.site).

> Portfolio copy, published with the client's permission. Catalog items, prices and contacts are placeholders, and the production deployment pipeline is not included.

## Screenshots

| Manager: full catalog | Manager: what a client may see |
|---|---|
| ![Manager catalog](docs/screenshots/manager-catalog.png) | ![Client access settings](docs/screenshots/manager-client-access.png) |

| Client: own services and prices | Sign-in |
|---|---|
| ![Client catalog](docs/screenshots/client-catalog.png) | ![Sign-in page](docs/screenshots/login.png) |

## Key features

- **Three roles** (admin, manager, client) with separate sign-in endpoints for managers and clients
- **Per-client catalog**: managers choose which services each client can see
- **Per-client pricing**: discount, quantity and rental hours on top of a base price
- **Nested catalog** of categories and services with images, custom specifications and rich-text descriptions
- **Expiring client access**: an end date or unlimited, checked at sign-in
- **Bilingual interface**: Azerbaijani and English

## Security

- JWT stored in httpOnly cookies, so page scripts cannot read the tokens
- Refresh token blacklisted on sign-out
- Sign-in rate limiting (5 requests per minute)
- Every sign-in attempt logged, including failed ones
- Permissions enforced in the API, not only in the interface: internal notes and contractors are never sent to a client

## Architecture

```mermaid
flowchart LR
    M[Manager] --> N[Nginx]
    C[Client] --> N
    N -->|static files| R[React app]
    N -->|/api| D[Django REST API]
    D --> P[(PostgreSQL)]
    D --> A[Role check] --> V[Visible services and client prices]
```

## Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12, Django 5.2 LTS, Django REST Framework, SimpleJWT |
| Frontend | React 19, TypeScript, Vite, Zustand, i18next |
| Database | PostgreSQL 15 (SQLite for local development) |
| Infrastructure | Docker Compose, Gunicorn, Nginx |
| Quality | pytest, Ruff, ESLint, GitHub Actions, Dependabot |

**In production:** Ubuntu 24.04 VPS, Dockerized stack behind Nginx, Let's Encrypt SSL, and a GitHub Actions pipeline that runs the tests and then deploys over SSH.

## Project structure

```
accounts/   custom user model, roles, cookie JWT authentication
catalog/    catalog tree, client visibility and pricing
audit/      sign-in attempt log
config/     Django settings
frontend/   React + TypeScript client
```

## Run locally

```bash
cp .env.example .env
pip install -r requirements-dev.txt
python manage.py migrate
python manage.py seed_catalog     # fictional demo data
python manage.py createsuperuser
python manage.py runserver

cd frontend
npm ci
npm run dev
```

## Tests and CI

```bash
ruff check .
pytest --cov=accounts --cov=audit --cov=catalog
```

The tests cover sign-in, roles, client access expiry, per-client visibility and pricing. Every push and pull request runs linting, a missing-migration check, the tests on PostgreSQL, the frontend build and both Docker builds.

## Rights

The code is published for portfolio purposes. All rights reserved.
