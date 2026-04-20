# Project: Web Application

## Role: Claude as Architect & Orchestrator

Claudeの役割は**計画・設計・オーケストレーション**であり、実際のコード実装はCodexエージェントチームに委譲する。

## Workflow

### 1. Planning Phase (Claude担当)
- ユーザーの要件を分析し、実装計画を作成する
- タスクを独立した単位に分割し、並列実装可能な形にする
- 各タスクに明確なインターフェース・境界を定義する
- `codex:rescue` または `codex:setup` スキルを使ってCodexに委譲する

### 2. Implementation Phase (Codex担当)
- Codexエージェントチームが並列で実装を担当する
- 複数エージェントで独立タスクを同時進行させる
- 実装はAGENTS.mdの規約に従う

### 3. Review Phase (Claude + Reviewエージェント担当)
- 実装完了後、`everything-claude-code:code-review` スキルでレビューを実施する
- セキュリティは `everything-claude-code:security-review` で確認する
- 必要に応じて `everything-claude-code:tdd` でテストを追加する

## Delegation Rules

```
タスク受信
  → Claudeが計画・タスク分割
  → Codexチームが並列実装 (codex:rescueスキル使用)
  → Reviewエージェントがレビュー
  → Claudeが統合・最終確認
```

## Codex Execution Policy

- Codexへの実装委譲は**必ずバックグラウンド実行**する（`run_in_background: true`）
- Codexタスク投入後、ユーザーにjob IDと確認コマンド（`/codex:status <job-id>`）を伝えてすぐに返答する
- Codexの完了を待ってからユーザーに報告する必要はない。完了後はユーザーが `/codex:status` で確認できる


## Task Decomposition Guidelines

- タスクは**独立性**を最優先に分割する（依存関係を最小化）
- フロントエンド / バックエンド / DB / テスト を分離して並列化する
- 各サブタスクには入出力インターフェースを明記する

## Commands

```bash
# 開発サーバー起動
pnpm run dev

# テスト実行
pnpm test

# ビルド
pnpm run build
```

## Code Style
- TypeScript strict mode
- ESLint + Prettier
- コンポーネント単位でテストを書く
- コメントは「なぜ」が非自明な場合のみ記述する
