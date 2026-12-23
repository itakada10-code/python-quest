# パイソン育成クエスト（python-quest）

Python初心者がスマホで楽しく学べる「育成型」学習Webアプリ。
Vite + React + TypeScript。Pythonはブラウザ内の Pyodide で実行し、サーバーは使わない。保存は localStorage。

> 公開URL：**https://itakada10-code.github.io/python-quest/** （GitHub Pages。main に push すると自動で公開し直す）
>
> 2026-12-13 に、非公開リポジトリ `itakada10-code/iotakada` の `python-quest/` フォルダから、このリポジトリに移した（以前の履歴は iotakada のブランチ `claude/optimistic-mccarthy-lub6l1` にある）。今後の作業はこのリポジトリで行う。

## Macでの起動手順

```bash
# 前提：Node.js 20以上（確認は node -v。なければ https://nodejs.org か `brew install node`）
git clone https://github.com/itakada10-code/python-quest.git   # 既にあれば git pull
cd python-quest
npm install
npm run dev          # → http://localhost:5173 を開く
```

- **スマホ実機で見る**：Macとスマホを同じWi-Fiにつなぎ、`npm run dev` で表示される `Network: http://192.168.x.x:5173` をスマホのブラウザで開く
- `npm test`：判定・ヒント・成長/ストリーク計算のテスト（Vitest）
- `npm run build`：`dist/` に本番用ファイルを出力。`npm run preview` で確認できる
- `npm run build:artifact`：claude.ai アーティファクト用の版を `dist-artifact/` に出力する（下の「アーティファクト版のしくみ」参照）
- 環境変数 `VITE_PYODIDE_INDEX_URL` を付けてビルドすると、Pyodideをそのurl（CDNなど）から読み込む。普段は不要
- `npm run dev` / `npm run build` の前に、`scripts/copy-pyodide.mjs` が `node_modules/pyodide` を `public/pyodide/` に自動コピーする（このフォルダはgit管理外）

## スマホで遊ぶ方法

0. **携帯アプリとして使う（PWA・おすすめ）**：https://itakada10-code.github.io/python-quest/ を携帯のブラウザで開き、「ホーム画面に追加」する。ピヨのアイコンから全画面で開け、1回開いたあとはオフラインでも動く。ログインやGitHubアカウントは不要

1. **claude.aiのアーティファクト（本人のみ閲覧可）**：https://claude.ai/artifact/Wt9SrsDLj1vUDeC6WSiNS5
   - `npm run build:artifact` の出力（`dist-artifact/` の pyodide 以外の index.html・assets・icons と、pyodide/ の5ファイル）を公開したもの。アーティファクトは Service Worker を使えないので、sw.js と manifest は外してある（オフライン不可・ホーム画面アプリにはならない）
   - 更新するときは、もう一度 build:artifact して、同じアーティファクトに `mode: replace` で再公開する（Claude Codeに「アーティファクトを更新して」と頼む）。JSのファイル名はビルドごとに変わるので、公開直前に `dist-artifact/` の中身を確認する
   - 進み具合は、そのブラウザのlocalStorageに保存される（端末やアプリが変わると引き継がれない）
2. **Macの開発サーバー**：上の「スマホ実機で見る」の手順（同じWi-Fi）

### 携帯アプリ（PWA）として公開する

- PWA用のファイル：`public/manifest.webmanifest`（名前・アイコン・全画面表示）、`public/sw.js`（オフライン用の Service Worker）、`public/icons/`（ピヨのアイコン。`Character.tsx` のヒナ・うれしい顔から作成）、`index.html` の apple-touch-icon などのタグ
- Service Worker は本番ビルドでだけ登録する（`src/main.tsx`）。インストール時に Pyodide 本体（約13MB）を先に保存するので、1回開いたあとはオフラインでもPythonが動く。画面(HTML)はネット優先なので、更新はすぐ反映される
- **Pyodide を更新したときや、キャッシュを作り直したいとき**は、`public/sw.js` の `CACHE = 'python-quest-v1'` の数字を上げる
- Service Worker は HTTPS（または localhost）でしか動かない。Macの開発サーバーを Wi-Fi 経由で開く場合（http://192.168…）は、ホーム画面に追加はできるが、オフラインでは動かない
- 公開先の例（どれも無料枠あり。`dist/` フォルダをそのまま置けばよい。`base: './'` なのでサブパスでも動く）
  - Netlify Drop（https://app.netlify.com/drop）：Macのブラウザで `dist` フォルダをドラッグ＆ドロップするだけ
  - Cloudflare Pages：ダッシュボードの「Direct Upload」で `dist` をアップロード
  - **GitHub Pages（採用）**：`.github/workflows/pages.yml` が、main に push するたびに テスト → ビルド → Pages 公開 を自動で行う。公開URLは https://itakada10-code.github.io/python-quest/
    - 最初に一度だけ必要な設定：リポジトリを Public にする（Settings → General → Change visibility）、Settings → Pages → Source を「GitHub Actions」にする
    - 手動で公開し直すとき：Actions タブ →「GitHub Pages に公開」→「Run workflow」
- 確認済み（Linux の Chromium）：manifest の読み込み、Service Worker の登録とキャッシュ、オフラインで再読み込みしてPythonを実行できること。iPhone/Android 実機での「ホーム画面に追加」は未確認

### アーティファクト版のしくみ（2026-12-12 に原因調査して対応）

アーティファクトのページには次の制限があり、ふつうのビルドやCDN版ではPythonが「準備中」のまま止まった。

- `fetch` は自分のファイル（'self'）と blob: にしか送れない（CSP の connect-src）。CDNからのスクリプト読み込みは許可されているが、PyodideはWebAssembly本体や標準ライブラリを fetch で読むのでブロックされる。しかも Pyodide は WebAssembly の読み込み失敗を警告ログに出すだけで止まる
- `.zip` のファイルは公開できない（Pythonの標準ライブラリ `python_stdlib.zip` が置けない）

そこで、次のように対応した。

1. Pyodide本体（`pyodide.mjs` / `pyodide.asm.mjs` / `pyodide.asm.wasm` / `pyodide-lock.json`）は、アーティファクト自身のファイルとして置く
2. 標準ライブラリは、`scripts/make-stdlib-subset.mjs` が Node 上で Pyodide を実際に動かし、使われたモジュール（約150ファイル、`.py` のソース）だけを `pyodide/stdlib.json` に書き出す
3. `.env.artifact` の `VITE_PYODIDE_STDLIB_JSON=1` のとき、`src/lib/pyodide.ts` が stdlib.json を読み込む。中身が空のzipを標準ライブラリとして渡し、`fsInit` で `/lib/python3.xx/` に各ファイルを書き込んで、`PYTHONPATH` に加える
4. 学習者が stdlib.json にないモジュールを import すると ModuleNotFoundError になる。必要になったら `make-stdlib-subset.mjs` のサンプルコードに import を足す
5. Pythonの読み込みは120秒で時間切れにして、「読み込みに失敗しました」と表示する（固まったままにしない）

## ファイル構成

```
src/
  data/                ← 問題文・ヒント・キャラ設定（コードと分離。内容の追加・修正はここだけ）
    stages.ts          Lv1の全ステージ（説明・例・穴埋め・自分で書く・期待値・XP）
    types.ts           ステージデータの型。判定ルール：exact / nonEmpty / lines(正規表現)
    hints.ts           よくあるエラー → やさしい日本語ヒント、出力ちがいのメッセージ
    character.ts       成長段階（卵/ヒナ/成体）・表情(Mood)・セリフ・XPのしきい値
  lib/
    pyodide.ts         Pyodide読込と実行（標準出力とエラーを捕まえて返す）
    judge.ts           出力の正誤判定（行末空白・最後の改行は無視）
    hints.ts           コード＋エラー文からヒントを選ぶ（printのスペルミス検出など）
    progress.ts        XP・アンロック・成長段階・ストリーク計算（純粋関数）
    storage.ts         localStorage 読み書き（キー: python-quest/save, version: 1）
    date.ts            ローカル日付キー・日数差
  screens/             Home（ホーム） / Stage（4段階） / Clear（クリア）
  components/          Character（手描き風SVGのひよこ「ピヨ」）, XpBar, StepIndicator, CodeEditor(記号ボタン付き), OutputPanel, useRunner
  __tests__/logic.test.ts
scripts/copy-pyodide.mjs        Pyodideを public/pyodide にコピー（dev/build の前に自動実行）
scripts/make-stdlib-subset.mjs  アーティファクト版用の stdlib.json を作る
scripts/prepare-artifact.mjs    build:artifact の仕上げ（zip・sw.js・manifest を消し、stdlib.json を作る）
public/manifest.webmanifest     PWAの設定（名前・アイコン・全画面表示）
public/sw.js                    オフライン用 Service Worker
public/icons/                   アプリのアイコン（ピヨ）
```

## 仕様メモ（現在の数値）

- ステージ：Lv1 の 1-1〜1-5 ＋ BOSS。前のステージの「自分で書く」を正解すると次が開く
- 各ステージ4段階：説明 → 例を見る（実行可）→ 穴埋め（正解で次へ。2回ミスで「答えを見る」）→ 自分で書く（「ヒントを見る」あり）
- XP：穴埋め +10、自分で書く +20（ボスは +50）。各パートとも初回正解のときだけもらえる。Lv1の合計は210 XP
- 成長：卵 →（合計30 XP）ヒナ → ボスの「自分で書く」を正解すると成体。キャラのLvは 20 XPごとに +1（表示用）
- ストリーク：その日の最初の正解で更新。前回が昨日なら +1、2日以上あいたら 1 に戻る。ホームでは、途切れていれば 0 と表示
- 1-2（名前）とボスは、答えが人それぞれなので「何か表示されればOK」「各行を正規表現で判定」で採点する

## 今できていること

- ホーム（キャラ・経験値バー・連続日数・ステージ一覧・データリセット）、ステージ画面、クリア画面（獲得XP・キャラの反応・進化演出）
- 育成キャラ「ピヨ」：ゆるかわ系のオリジナルデザインのひよこ（既存キャラには似せない方針）。`components/Character.tsx` のSVGで、たまご／殻をかぶったヒナ／マントの勇者ひよこ × 表情4種（ふつう・うれしい・しょんぼり・びっくり）。ステージ中は正解・不正解に小さく反応し、クリア画面では進化時にびっくり顔になる
- Pyodide によるブラウザ内実行（npm パッケージを同梱し、CDN不要）。ステージ画面を開いた時点で先読みする
- エラーヒント：引用符の閉じ忘れ、全角スペース、全角カッコ、全角/スマート引用符、全角記号、printのスペルミス、Printの大文字、引用符のかこみ忘れ(NameError)、文字＋数のTypeError、カッコの閉じ忘れ・閉じすぎ、インデント、0除算
- スマホ対応：縦長1カラム（最大幅480px）、記号入力ボタン、自動大文字化・自動修正のオフ、iOSのズーム防止（入力欄16px）
- 確認済み：`npm test`（13件）・`npm run build` が通る。Linux の Chromium（Playwright、iPhone相当の画面幅）で、1-1を最初から最後まで、ボス（3つの空欄・成体への進化）、主なエラーヒントの表示を確認した（実際のPyodideのエラーメッセージで確認）

## 未確認のこと

- **アーティファクト版を実機（iPhone）で開いたときの動作**。アーティファクトの表示環境を再現したブラウザ（Linux の Chromium）では、例の実行・穴埋めの判定・エラーヒント・クリアまで動くことを確認済み（Pythonの読み込みと実行で約1秒）。iPhone では約13MBのダウンロードと WebAssembly の起動が必要
- **iPhone / Android の実機**での表示・操作（とくに iOS Safari のスマート引用符、キーボード表示時のレイアウト、Pyodideの読み込み時間とメモリ）
- Mac の Safari / Chrome での動作
- 1-2〜1-5 の全問を画面から通しでプレイ（判定ロジックはテスト済み。画面からは1-1とボスのみ確認）
- 問題文・説明文が初心者にとって分かりやすいか（実際の学習者での確認）

## 2026-12-23 の追加（Lv2〜Lv6）

- Lv2 変数の森（変数・f文字列・input・int）／Lv3 分かれ道の洞窟（if）／Lv4 くり返しの塔（for・while）／Lv5 道具屋の町（リスト・辞書）／Lv6 魔法の神殿（関数・return・try）を追加。全35ステージ。問題文は `src/data/worlds/lv◯.ts`、一覧は `src/data/stages.ts`
- `write.answer`（お手本。3回まちがえると見られる）、`write.mustUse`（出力が合っていても、お題の書き方を使っていないと正解にしない）、`inputs`（input() に順番に渡す文字）
- `src/lib/harness.ts`：Python側の実行の仕組み。sys.monitoring で3秒の時間切れを入れ、無限ループを止める（Web Worker は使っていない）
- 「Claudeに聞く」：ステージ・コード・エラーをまとめた質問文をコピーする（`components/AskClaude.tsx`、`lib/question.ts`）
- `src/__tests__/lessons.test.ts`：全ステージの例・穴埋めの答え・お手本を、実際の Pyodide で動かして確かめる。ステージを足したら必ず `npm test`
- 上の「仕様メモ」「次にやること」のうち、Lv1だけを前提にした記述は古い

## 次にやること（候補）

1. Macとスマホ実機で一通りプレイし、文言・ボタンの大きさ・説明の量を調整する
2. Pyodideの実行を Web Worker に移す（今はメインスレッドで実行しているため、今後 while を教えると無限ループで画面が固まる。タイムアウトと停止ボタンが必要）
3. `input()` への対応（今は未対応。Lv2以降で変数・input を扱うなら必要）
4. Lv2（変数・input）以降のステージを `src/data/` に追加する。ワールドが増えたら stages をワールド単位に分ける
5. キャラの名前変更UI、表情・ポーズの追加（ねむい・考え中など）、Lv2以降の新しい成長段階
6. iPhone/Android 実機で、公開URLから「ホーム画面に追加」とオフライン動作を確認する
7. 学習記録（解いた日のカレンダー）、ストリークが途切れそうなときの通知など
