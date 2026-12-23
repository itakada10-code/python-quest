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
      '＋ － ＊ ／ ％ ＝ ： などの全角記号は、Pythonでは使えないよ。半角の + - * / % = : に直してね。（引用符の中の文字はOK）',
    errorPattern: /invalid character '[＋－＊／％＝，．：＜＞｛｝［］、。]'/,
  },
  {
    id: 'time-limit',
    title: 'くり返しが終わらなかったよ',
    message:
      'while の条件が、いつまでも「正しい」ままになっていないかな？くり返しの中で、hp = hp - 10 のように箱の中身を変えているか確認しよう。',
    errorPattern: /TimeLimit/,
  },
  {
    id: 'missing-colon',
    title: '行の終わりの「:」を忘れているかも',
    message: 'if・elif・else・for・while・def・try・except の行は、最後に半角の : （コロン）をつけるよ。',
    errorPattern: /expected ':'/,
  },
  {
    id: 'if-assign',
    title: '「同じ？」は = を2つ書くよ',
    message: '1つの = は「箱に入れる」、2つの == は「同じかどうか調べる」だよ。if の中では == を使おう。',
    errorPattern: /Maybe you meant '=='/,
  },
  {
    id: 'need-indent',
    title: '字下げが足りないよ',
    message:
      'if や for、def の次の行は、行のはじめに半角スペースを4つ入れよう。「→字下げ」ボタンで一度に入るよ。',
    errorPattern: /expected an indented block/,
  },
  {
    id: 'indent',
    title: '行のはじめの空白がそろっていないよ',
    message:
      'Pythonでは、行のはじめの空白（字下げ）に意味があるんだ。中身の行は同じ数だけ下げて、それ以外の行は左はしから書こう。',
    errorPattern: /unexpected indent|unindent does not match|TabError/,
  },
  {
    id: 'index',
    title: 'その番号の中身はないよ',
    message: 'リストの番号は0から始まるよ。3つ入っていたら、使える番号は 0、1、2 だよ。',
    errorPattern: /IndexError/,
  },
  {
    id: 'key',
    title: '辞書にその名前がないよ',
    message: '辞書に入っている名前と、書いた名前がぴったり同じか確認しよう。',
    errorPattern: /KeyError/,
  },
  {
    id: 'int-value',
    title: '数に変えられない文字だよ',
    message: 'int() で数にできるのは "20" のような数字だけだよ。',
    errorPattern: /invalid literal for int/,
  },
  {
    id: 'eof',
    title: 'input() の回数が多いよ',
    message: '用意された入力より多く input() を書いているみたい。入力の数と同じ回数にしよう。',
    errorPattern: /EOFError/,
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
    title: '文字を引用符のかこみ忘れか、箱の名前ちがいかも',
    message:
      'Pythonは、引用符でかこまれていない言葉を「名前（変数）」だと思ってさがすよ。表示したい文字は "..." でかこもう。箱（変数）のつもりなら、名前のつづりと、先に「名前 = 中身」と書いてあるかを確認してね。',
    errorPattern: /NameError: name '.+' is not defined/,
  },
  {
    id: 'str-plus-int',
    title: '文字と数をそのまま + でつなげられないよ',
    message:
      '"HP：" + 100 のように、文字と数を + でつなげるとエラーになるよ。数も "100" のように引用符でかこむか、printを分けて書こう。入力した文字を計算したいなら int() で数に変えよう。',
    errorPattern: /can only concatenate str|unsupported operand type\(s\) for \+: 'int' and 'str'/,
  },
  {
    id: 'zero-division',
    title: '0 でわり算はできないよ',
    message: '数を 0 でわることはできないんだ。わる数を確認してみよう。',
    errorPattern: /ZeroDivisionError/,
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
