# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project: Neural Playground — Web Application

ニューラルネットワークをインタラクティブに可視化・学習させるWebアプリ。
フロントエンド（Next.js）とバックエンド（FastAPI）の2サービス構成。

---

## Role: Claude as Architect & Orchestrator

Claudeの役割は**計画・設計・オーケストレーション**であり、実際のコード実装はCodexエージェントチームに委譲する。

### Workflow

1. **Planning (Claude担当)** — 要件分析・タスク分割・インターフェース定義。`codex:rescue` または `codex:setup` スキルで委譲。
2. **Implementation (Codex担当)** — 並列実装。AGENTS.md の規約に従う。
3. **Review (Claude + エージェント)** — `everything-claude-code:code-review` → `everything-claude-code:security-review` → 必要なら `everything-claude-code:tdd`。

```
タスク受信 → Claudeが計画・分割 → Codex並列実装 → Reviewエージェント → Claude統合確認
```

**Codex実行ポリシー:** 委譲は必ず `run_in_background: true`。投入後すぐjob IDをユーザーに伝える。完了待ち不要。

**タスク分割:** 独立性を最優先。フロントエンド / バックエンド / テスト を分離。

---

## Architecture

### Frontend (`frontend/`) — Next.js 15 + React 19 + TypeScript

- App Router 使用。`src/app/` 配下にページを置く。
- **Playground** (`src/app/playground/`) がメイン機能:
  - `_lib/nn.ts` — ブラウザ内で動くJSニューラルネット実装（バックエンド不要）
  - `_lib/tokens.ts` — activation名などの型定数
  - `_hooks/useTraining.ts` — `NeuralNet` を `useRef` で保持し、`requestAnimationFrame` ループで学習を回すカスタムフック
  - `_components/` — UI部品（Radix UI ベース）
- スタイル: Tailwind CSS v3 + clsx/tailwind-merge。可視化: D3.js。

### Backend (`backend/`) — FastAPI + Python 3.12 + NumPy

- `src/main.py` — FastAPI app、CORSミドルウェア
- `src/routers/training.py` — `/api` プレフィックスのルーター
- `src/models/neural_network.py` — NumPyによるNN実装。`NetworkStore` がインメモリでネットワークをUUID管理
- `src/schemas/network.py` — Pydanticスキーマ

**API エンドポイント:**

| Method | Path | 説明 |
|--------|------|------|
| POST | `/api/network/create` | ネットワーク作成 |
| POST | `/api/network/train/step` | Nエポック学習 |
| POST | `/api/network/predict` | グリッド予測（決定境界） |
| GET | `/api/datasets/{name}` | データセット取得 (`circles`/`xor`/`spiral`/`gaussian_blobs`) |

`NetworkStore` はインメモリ — サーバー再起動でネットワークは消える。

### Docker

`docker-compose.yml` でフロント・バックをコンテナ化。`just up` で両サービス起動。

---

## Commands

```bash
# Docker経由で全サービス起動/停止
just up && just down && just logs

# フロントエンド（ローカル）
just fe-dev        # next dev
just fe-test       # vitest run
just fe-lint       # eslint
just fe-typecheck  # tsc --noEmit
just fe-fmt        # prettier

# バックエンド（ローカル）
just be-dev        # uvicorn --reload --port 8000
just be-sync       # uv sync
just be-lint       # ruff check
just be-fmt        # ruff format
just be-typecheck  # mypy src/

# まとめて実行
just lint && just fmt && just test && just sync
```

---

## Code Style

- **TypeScript:** strict mode。`@/` エイリアスで `src/` を参照。
- **Python:** ruff（lint/format）+ mypy（型検査）。`from __future__ import annotations` を先頭に付ける。
- コメントは「なぜ」が非自明な場合のみ。
