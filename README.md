# パイソン育成クエスト

ひよこの「ピヨ」を育てながら、スマホでPythonを学ぶ育成型の学習Webアプリです。

▶ **遊ぶ：https://itakada10-code.github.io/python-quest/**

- ブラウザだけで動きます（Pythonはブラウザ内の [Pyodide](https://pyodide.org/) で実行。サーバーやログインは不要）
- スマホで「ホーム画面に追加」すると、アプリのように全画面で開け、オフラインでも遊べます
- 進み具合は、その端末のブラウザに保存されます

## 内容（Lv1 はじまりの村）

print・文字列・数値を、5ステージ＋ボスで学びます。各ステージは「説明 → 例を見る → 穴埋め → 自分で書く」の4段階。
正解すると経験値がもらえ、ピヨが たまご → ヒナ → 成体 と育ちます。

## 開発

```bash
npm install
npm run dev     # http://localhost:5173
npm test
npm run build   # dist/ に出力
```

詳しい仕様・引き継ぎメモは [CLAUDE.md](./CLAUDE.md) を参照してください。
