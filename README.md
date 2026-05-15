# CameraCompare

ブラウザだけで動く、カメラ作例の比較画像メーカー。複数枚の写真を並べてラベルを付け、SNS 用の一枚画像として書き出せます。画像はサーバーに送信されず、すべてあなたのブラウザ内で処理されます。

**公開サイト**: https://remon-nomer66.github.io/CameraCompare/

## できること

- **2枚 (横並び)** または **4枚 (2×2)** のレイアウト
- 各画像に **上ラベル (オーバーレイ・白／黒切替) + 下ラベル**
- 画像比率プリセット: `1:1` / `4:3` / `3:2` / `16:9` / `3:4` / `2:3` / `9:16` / 自動
- 出力サイズプリセット: Instagram 正方形 (1:1) / Instagram 縦 (4:5) / X 横 (16:9) / ストーリー縦 (9:16)
- 上部ヘッダー: **テキスト** または **ロゴ画像 (任意のアップロード)**
- ロゴの **背景透過**: プレビュー上をクリックして色を選び、許容範囲スライダーで調整
- **マイライブラリ**: 一度使ったロゴをブラウザ内 (IndexedDB) に保存し、次回から再利用
- 入力フォーマット: **HEIC** / JPEG / PNG / WebP / GIF / AVIF
- 出力フォーマット: JPEG / PNG / WebP
- 上部ブランドサイズのスライダー調整
- **日本語 / English** UI

## 使い方

1. [公開サイト](https://remon-nomer66.github.io/CameraCompare/) を開きます
2. 必要に応じて上部ブランド (テキストまたはロゴ画像) を設定します
3. 「2枚」か「4枚」のレイアウトを選びます
4. 各スロットに画像を読み込み、上下のラベルを入力します
5. 画像比率と出力サイズを選びます
6. **ダウンロード** を押すと、ブラウザの「名前を付けて保存」ダイアログが開きます (Chrome / Edge) または既定のダウンロードフォルダに保存されます (Safari / Firefox)

## 開発

ローカルで動かす場合:

```bash
npm install
npm run dev       # http://localhost:5173/CameraCompare/
npm test          # 単体テスト
npm run build     # 本番ビルド → dist/
npm run preview   # ビルド成果物のプレビュー
```

### 技術スタック

- Vite + React 18 + TypeScript
- Canvas 2D API (画像合成)
- `idb` (IndexedDB ラッパー)
- `heic2any` (HEIC → JPEG 変換、動的 import)

## デプロイ

`main` への push で GitHub Actions が自動的に GitHub Pages へデプロイします (`.github/workflows/deploy.yml`)。
