// よくあるエラーへの、初心者向けヒント集。
// 上から順にチェックし、当てはまったものを（最大2つ）表示する。
// - codePattern: 書いたコードに対する正規表現
// - errorPattern: Pythonのエラーメッセージに対する正規表現
// どちらか片方でも当てはまればヒントを出す。

export interface HintRule {
  id: string;
  title: string;
  message: string;
  codePattern?: RegExp;
  errorPattern?: RegExp;
}

export const hintRules: HintRule[] = [
  {
    id: 'zenkaku-space',
    title: '全角スペースがまざっているよ',
    message:
      '日本語入力のままスペースを押すと「全角スペース」になって、Pythonは読めないんだ。日本語入力をオフにしてからスペースを入れ直してね。',
    codePattern: /　/,
  },
  {
    id: 'zenkaku-paren',
    title: 'カッコが全角になっているよ',
    message:
      '「（ ）」は全角のカッコだよ。Pythonでは半角の「( )」を使うんだ。英語入力に切り替えて打ち直してみよう。',
    codePattern: /[（）]/,
  },
  {
    id: 'zenkaku-quote',
    title: '引用符が全角（またはスマート引用符）になっているよ',
    message:
      '“ ” や ＂ は、Pythonの引用符として使えないよ。半角の " を使おう。iPhoneの場合は「設定 → 一般 → キーボード → スマート句読点」をオフにするか、下の記号ボタンの " を使うと確実だよ。',
    codePattern: /[“”＂‘’「」]/,
  },
  {
    id: 'zenkaku-symbol',
    title: '記号が全角になっているよ',
    message:
      '＋ － ＊ ／ ％ ＝ などの全角記号は、Pythonでは使えないよ。半角の + - * / % = に直してね。（引用符の中の文字はOK）',
    errorPattern: /invalid character '[＋－＊／％＝，．]'/,
  },
  {
    id: 'unclosed-quote',
    title: '引用符を閉じ忘れているかも',
    message:
      '文字列は " ではじめて " でおわるよ。前と後ろ、ペアになっているか確認してみよう。例：print("こんにちは")',
    errorPattern: /unterminated string literal|EOL while scanning string literal/,
  },
  {
    id: 'unclosed-paren',
    title: 'カッコを閉じ忘れているかも',
    message: '「(」を開いたら、最後に「)」で閉じよう。カッコの数が左右で同じか数えてみてね。',
    errorPattern: /'\(' was never closed|unexpected EOF while parsing/,
  },
  {
    id: 'extra-paren',
    title: 'カッコが多すぎるかも',
    message: '「)」が「(」より多くなっているみたい。余分な「)」を消してみよう。',
    errorPattern: /unmatched '\)'/,
  },
  {
    id: 'print-capital',
    title: 'print は小文字で書こう',
    message:
      'Pythonは大文字と小文字を区別するよ。Print や PRINT ではなく、すべて小文字の print と書いてね。スマホは最初の文字が自動で大文字になることがあるので注意！',
    errorPattern: /name '(Print|PRINT|PRint|PrInt)' is not defined/,
  },
  {
    id: 'print-typo',
    title: 'print のつづりをチェック！',
    message: 'p・r・i・n・t の5文字になっているか確認しよう。pirnt や prnt になっていないかな？',
    // 実際の判定は lib/hints.ts の「printに似た名前か」チェックで行う
  },
  {
    id: 'name-error',
    title: '文字を引用符でかこみ忘れているかも',
    message:
      'Pythonは、引用符でかこまれていない言葉を「名前（変数）」だと思ってさがすよ。表示したい文字は "..." でかこもう。',
    errorPattern: /NameError: name '.+' is not defined/,
  },
  {
    id: 'str-plus-int',
    title: '文字と数をそのまま + でつなげられないよ',
    message:
      '"HP：" + 100 のように、文字と数を + でつなげるとエラーになるよ。数も "100" のように引用符でかこむか、printを分けて書こう。',
    errorPattern: /can only concatenate str|unsupported operand type\(s\) for \+: 'int' and 'str'/,
  },
  {
    id: 'zero-division',
    title: '0 でわり算はできないよ',
    message: '数を 0 でわることはできないんだ。わる数を確認してみよう。',
    errorPattern: /ZeroDivisionError/,
  },
  {
    id: 'indent',
    title: '行のはじめに空白が入っているよ',
    message:
      'Pythonでは、行のはじめの空白（インデント）に意味があるんだ。今はまだ、行の先頭に空白を入れずに書こう。',
    errorPattern: /IndentationError|unexpected indent/,
  },
  {
    id: 'syntax-generic',
    title: '書き方にまちがいがあるみたい',
    message:
      'エラーの行番号（line ◯）を見て、その行の引用符・カッコ・記号が半角になっているか、ペアになっているかを確認してみよう。',
    errorPattern: /SyntaxError/,
  },
];

/** 出力がちがったときのヒント */
export const wrongOutputHints = {
  empty: '何も表示されなかったよ。print(...) を書き忘れていないかな？',
  tooFewLines: (expected: number, actual: number) =>
    `${expected}行表示してほしいところ、${actual}行になっているよ。printの数をたしかめてみよう。`,
  tooManyLines: (expected: number, actual: number) =>
    `${expected}行でいいところ、${actual}行表示されているよ。よけいなprintがないかな？`,
  lineDiff: (line: number) => `${line}行目がちがうみたい。お題の文字や数字と見くらべてみよう。`,
  spaces: '文字のあいだの空白（スペース）がちがうかも。お題とぴったり同じにしてみよう。',
};
