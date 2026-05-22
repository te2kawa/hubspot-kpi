# 商談 KPI ダッシュボード

HubSpot MCP + Google Drive MCP を使ったリアルタイム KPI ダッシュボードです。

## 機能

- **受注率・案件化率** を分子・分母ごとにパイプライン・ステージ・日付軸を自由定義して取得
- **担当者フィルター**（複数選択可）
- **前期間比較**（今月/先月/四半期/今年 vs 前期間）
- **週次スナップショット**を Google スプレッドシートに保存 → 推移グラフで可視化

## セットアップ

```bash
npm install
npm run dev
```

## デプロイ（GitHub Pages）

1. このリポジトリを GitHub に push
2. Settings → Pages → Source を **GitHub Actions** に設定
3. `main` ブランチに push すると自動デプロイ

## 前提

Claude.ai 上で動作し、以下の MCP が接続済みであること:
- HubSpot MCP (`https://mcp.hubspot.com/anthropic`)
- Google Drive MCP (`https://drivemcp.googleapis.com/mcp/v1`)

Anthropic API への fetch は claude.ai 経由で自動認証されます。

## スプレッドシート

`src/utils/constants.js` の `SHEET_ID` を変更することで別のスプレッドシートに切り替えられます。

現在の設定: `1qIYzqMrmQ6Fxtkeef2bOJ12VQAbptGB5gypjQgW62wY`
