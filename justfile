default:
    @just --list

up:
    docker compose up -d

down:
    docker compose down

build:
    docker compose build

logs:
    docker compose logs -f

logs-fe:
    docker compose logs -f frontend

logs-be:
    docker compose logs -f backend

restart:
    just down
    just build
    just up

ps:
    docker compose ps

fe-dev:
    cd frontend && pnpm dev

fe-build:
    cd frontend && pnpm build

fe-sync:
    cd frontend && pnpm install

fe-lint:
    cd frontend && pnpm lint

fe-fmt:
    cd frontend && npx prettier --write src

fe-typecheck:
    cd frontend && pnpm typecheck

fe-test:
    cd frontend && pnpm test

be-dev:
    cd backend && uvicorn src.main:app --reload --port 8000

be-sync:
    cd backend && uv sync

be-fmt:
    cd backend && uv run ruff format .

be-lint:
    cd backend && uv run ruff check .

be-typecheck:
    cd backend && uv run mypy src/

fmt:
    just fe-fmt
    just be-fmt

lint:
    just fe-lint
    just be-lint

test:
    just fe-test

sync:
    just fe-sync
    just be-sync