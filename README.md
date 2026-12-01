# weather-forecast

[天気予報 API（livedoor 天気互換）](https://weather.tsukumijima.net/) と互換性のある天気予報 API です。
天気データはランダムに生成します（同じ地域・同じ日付なら同じ結果になります）。

## 使い方

```bash
pnpm install
pnpm dev          # http://localhost:8080 で起動（PORT 環境変数で変更可）
```

```bash
curl http://localhost:8080/api/forecast/city/400040

# 今日の降水確率（最大値）が 50〜80% の地域を検索（独自拡張）
curl 'http://localhost:8080/api/areas?min=50&max=80'
```

起動後、ブラウザで http://localhost:8080/ （または `/docs`）を開くと、機能仕様（`/docs/spec`）と API 仕様（`/docs/api`、Redoc）を閲覧できます。

天気予報の取得はパス形式（`/api/forecast/city/{地域ID}`）のみ対応しています（本家のクエリ形式 `?city=` は提供しません）。

地域 ID は [primary_area.xml](https://weather.tsukumijima.net/primary_area.xml) の 142 地点に対応しています。

## コマンド

```bash
pnpm dev          # tsx watch で開発サーバー起動（ホットリロード）
pnpm build        # tsc でコンパイル（出力: dist/）
pnpm start        # node dist/index.js で本番起動
pnpm test         # vitest run（ユニットテスト）
pnpm test:watch   # vitest（ウォッチモード）
pnpm lint         # eslint src/
```

## コンテナイメージ

main ブランチへの push（PR のマージ）時に GitHub Actions がイメージをビルドし、GitHub Container Registry に push します（linux/amd64）。
PR ではテストとイメージのビルド確認のみ行い、push はしません。

```bash
docker pull ghcr.io/cupperservice/weather-forecast:latest
docker run --rm -p 8080:8080 ghcr.io/cupperservice/weather-forecast:latest
```

| タグ | 内容 |
| --- | --- |
| `latest` | main の最新 |
| `sha-<短縮SHA>` | 各コミット |

ローカルでビルドする場合:

```bash
docker build -t weather-forecast .
```

## Kubernetes

ヘルスチェック用に `/healthz`（liveness）と `/readyz`（readiness）を用意しています。probe の設定例:

```yaml
containers:
  - name: weather-forecast
    image: ghcr.io/cupperservice/weather-forecast:latest
    ports:
      - containerPort: 8080
    livenessProbe:
      httpGet:
        path: /healthz
        port: 8080
      periodSeconds: 10
    readinessProbe:
      httpGet:
        path: /readyz
        port: 8080
      periodSeconds: 5
```

## ドキュメント

- 機能仕様: [docs/spec.md](docs/spec.md)
- API 仕様: [docs/openapi.yaml](docs/openapi.yaml)
