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
    just up

ps:
    docker compose ps

fe-dev:
    cd frontend && pnpm dev

fe-build:
    cd frontend && pnpm build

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

be-fmt:
    cd backend && ruff format .

be-lint:
    cd backend && ruff check .

be-typecheck:
    cd backend && mypy src/

fmt:
    just fe-fmt
    just be-fmt

lint:
    just fe-lint
    just be-lint

test:
    just fe-test
