// ステージデータの型。問題文の追加・修正は stages.ts だけを編集すればよい。

/** 正解判定のルール */
export type Judge =
  /** 標準出力が完全に一致（行末の空白・最後の改行は無視） */
  | { type: 'exact'; output: string }
  /** 1行以上、何か表示されていればOK（自分の名前など答えが人それぞれの問題用） */
  | { type: 'nonEmpty'; minLines?: number }
  /** 各行が正規表現にマッチすればOK（行数も一致が必要） */
  | { type: 'lines'; patterns: string[]; sample: string };

export interface Stage {
  id: string;
  /** 一覧に出す番号表記（例: "1-1", "BOSS"） */
  label: string;
  title: string;
  isBoss?: boolean;
  /** 説明パートで話すキャラ */
  speaker: { emoji: string; name: string };
  /** 説明（1要素＝1つの吹き出し）。`code` で囲むとコード表示 */
  explain: string[];
  example: {
    code: string;
    note: string;
  };
  fill: {
    prompt: string;
    /** "____" の部分が入力欄になる（複数可） */
    template: string;
    judge: Judge;
    /** 何度か間違えたときに見せる答え */
    answer: string[];
  };
  write: {
    prompt: string;
    /** 入力欄に最初から入っているコード */
    starter: string;
    judge: Judge;
    /** 「ヒントを見る」で出すヒント */
    hint: string;
    /** 何度か間違えたときに見せるお手本（テストで実際に動かして確認している） */
    answer: string;
    /** 出力が合っていても、この書き方を使っていなければ正解にしない */
    mustUse?: { pattern: string; message: string }[];
  };
  /** input() に順番に渡す文字（画面に「入力される文字」として見せる） */
  inputs?: string[];
  xp: { fill: number; write: number };
}

export interface World {
  id: string;
  title: string;
  /** 学ぶこと（短く） */
  topic: string;
  stages: Stage[];
}

export const BLANK = '____';
