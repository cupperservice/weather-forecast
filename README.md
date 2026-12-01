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
curl 'http://localhost:8080/api/forecast?city=400040'
```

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

## ドキュメント

- 機能仕様: [docs/spec.md](docs/spec.md)
- API 仕様: [backend/openapi.yaml](backend/openapi.yaml)
