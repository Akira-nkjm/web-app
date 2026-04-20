# AGENTS.md — Codex Implementation Guide

## Role: Codex as Implementation Team

Codexの役割は**実装**である。計画はClaude（CLAUDE.md参照）が担当し、Codexはその計画に従ってコードを書く。

## Implementation Rules

- 与えられたタスク範囲のみを実装する。計画を変更する場合は必ずClaudeに確認する
- 既存コードのスタイル・パターンを踏襲する
- 実装後は必ず型チェックとテストを実行して確認する
- コメントは「なぜ」が非自明な場合のみ記述する（「何をしているか」は書かない）

## Parallel Team Structure

複数のCodexエージェントが並列動作する場合の責任分担：

| チーム | 担当領域 |
|--------|---------|
| Frontend | UI コンポーネント、ページ、スタイル |
| Backend | API ルート、ビジネスロジック、ミドルウェア |
| Database | スキーマ、マイグレーション、クエリ |
| Testing | ユニットテスト、統合テスト |

## Verification Steps (実装後に必ず実行)

```bash
# 型チェック
npx tsc --noEmit

# Lint
npx eslint . --ext .ts,.tsx

# テスト
npm test

# ビルド確認
npm run build
```

## Code Conventions

- **言語**: TypeScript (strict: true)
- **フォーマット**: Prettier (設定ファイルに従う)
- **インポート**: 絶対パス優先 (`@/` エイリアス使用)
- **エラー処理**: システム境界（ユーザー入力・外部API）でのみバリデーション
- **テスト**: 新機能には必ずテストを追加する

## What NOT to do

- 要求されていない機能を追加しない
- 過剰な抽象化・リファクタリングをしない
- エラーハンドリングを過剰に追加しない
- 後方互換性ハックを追加しない
