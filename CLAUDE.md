# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 言語
回答は全て日本語でする

---
## コード修正時のルール（必ず守る）

コードを修正したときは、次をすべて行う。

1. **テストを追加・修正する**
   - unit test: `src/__tests__/` に、変更した処理のテストを追加・修正する（Vitest）。
2. **テストを実行して、すべて通ることを確認する**
   - unit test: `pnpm test`
   - 失敗したら原因を直して、再実行する。実行できなかったテストがある場合は、その理由を報告する。
3. **仕様の変更をドキュメントに反映する**
   - 機能の変更は [docs/spec.md](docs/spec.md)
   - API の変更は [openapi.yaml](docs/openapi.yaml)
   - 構成やコマンドの変更は、この CLAUDE.md と [README.md](README.md)

## Gitルール

- ブランチ名: `feature/<topic>`, `fix/<topic>`, `chore/<topic>`
- コミットメッセージ: `<type>: <概要>` 形式（例: `feat: ユーザー一覧APIを追加`）
- PR はレビュー承認後にマージする。main への直接 push 禁止
- シークレット・認証情報をコミットしない（`.env` は `.gitignore` に含める）

## 仕様

- 機能仕様: [docs/spec.md](docs/spec.md)（weather.tsukumijima.net 互換 API、ランダム生成の仕様）
- API 仕様: [docs/openapi.yaml](docs/openapi.yaml)

## コマンド
```bash
pnpm dev          # tsx watch で開発サーバー起動（ホットリロード）
pnpm build        # tsc でコンパイル（出力: dist/）
pnpm start        # node dist/index.js で本番起動
pnpm test         # vitest run（ユニットテスト）
pnpm test:watch   # vitest（ウォッチモード）
pnpm lint         # eslint src/
```

---

## アーキテクチャ
### 全体構成
- Hono フレームワーク（Node.js）、port 8080（`PORT` 環境変数で変更可）
- TypeScript 6 系（typescript-eslint が TS 7 未対応のため固定）
- pnpm 12（`package.json` の `packageManager` で固定。lockfile にも pnpm 自身のバージョンが記録される）
  - 依存パッケージのビルドスクリプトは `pnpm-workspace.yaml` の `allowBuilds` で許可/不許可を明示する（未設定だと `pnpm install` がエラーになる）

### ディレクトリ
- `src/index.ts`: サーバー起動
- `src/app.ts`: Hono アプリ定義（テストは `app.request()` で叩く）。ルート `/` は `/docs/spec` へリダイレクト
- `src/routes/forecast.ts`: `/api/forecast/city/:city` のルーティング・エラー応答（クエリ形式は提供せず 404）
- `src/routes/areas.ts`: `/api/areas`（降水確率による地域検索、独自拡張）のルーティング・パラメータ検証
- `src/lib/search.ts`: 降水確率による地域検索（`/api/forecast` と同じ生成結果を使う）
- `src/lib/json.ts`: 4 スペースインデントの JSON 応答
- `src/routes/health.ts`: k8s probe 用ヘルスチェック（`/healthz`: liveness、`/readyz`: readiness）
- `src/routes/docs.ts`, `src/lib/docs.ts`: `/docs` 配下でドキュメントを配信（spec.md を marked で HTML 化、openapi.yaml を Redoc で表示）。`docs/` は実行時に読むので、Docker イメージにも含める
- `src/lib/generator.ts`: 予報 JSON の生成（地域 ID + 日付シードで決定的）
- `src/lib/random.ts`, `src/lib/time.ts`: 乱数・JST 日時ユーティリティ
- `src/data/areas.ts`: 142 地点の定義、`src/data/weathers.ts`: 天気コード表

### コンテナ・CI
- `Dockerfile`: マルチステージビルド（node:24-alpine、本番依存と `dist/` のみを含む、非 root の `node` ユーザーで実行）
- `.github/workflows/container.yml`: PR と main への push で lint・テスト・ビルドとイメージのビルドを実行。main への push 時のみ `ghcr.io/cupperservice/weather-forecast` に push（タグ: `latest`, `sha-<短縮SHA>`、linux/amd64）
