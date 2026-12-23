// Lv1「はじまりの村」：print・文字列・数値

import type { Stage } from '../types';


export const lv1: Stage[] = [
  {
    id: 'lv1-1',
    label: '1-1',
    title: '村人に話しかけよう',
    speaker: { emoji: '🧑‍🌾', name: '村人' },
    explain: [
      'やあ、旅の人！この村では、Pythonの呪文で話すんだ。',
      '画面に文字を出す呪文は `print()` だよ。カッコの中に、出したい言葉を書くんだ。',
      '言葉（文字列）は、かならず `"` ダブルクォーテーションで前後をはさむこと！',
      'カッコも引用符も、半角（英語モード）で書いてね。',
    ],
    example: {
      code: 'print("おはよう")',
      note: '「実行」すると、カッコの中の言葉がそのまま表示されるよ。',
    },
    fill: {
      prompt: '空欄をうめて、「こんにちは」と表示しよう。',
      template: 'print("____")',
      judge: { type: 'exact', output: 'こんにちは' },
      answer: ['こんにちは'],
    },
    write: {
      prompt: '村人にあいさつしよう。1行目に「こんにちは」、2行目に「ぼくは旅の勇者です」と表示してね。（printを2回使うよ）',
      starter: '',
      judge: { type: 'exact', output: 'こんにちは\nぼくは旅の勇者です' },
      hint: 'print("こんにちは") の次の行に、もう1つ print(...) を書こう。',
      answer: 'print("こんにちは")\nprint("ぼくは旅の勇者です")',
    },
    xp: { fill: 10, write: 20 },
  },
  {
    id: 'lv1-2',
    label: '1-2',
    title: '自分の名前を名乗ろう',
    speaker: { emoji: '👵', name: '村のおばあさん' },
    explain: [
      'おや、見ない顔だねえ。名前を教えておくれ。',
      '`print("...")` の引用符の中には、ひらがな・カタカナ・漢字・英語、なんでも書けるよ。',
      '`print()` を何回も書くと、そのぶん何行も表示されるのさ。',
    ],
    example: {
      code: 'print("わたしの名前は")\nprint("ハナコ")',
      note: 'printは1回ごとに改行されるよ。',
    },
    fill: {
      prompt: '空欄に、自分の名前（ニックネームでもOK）を入れて表示しよう。',
      template: 'print("____")',
      judge: { type: 'nonEmpty' },
      answer: ['タロウ（自分の名前に変えてね）'],
    },
    write: {
      prompt: '自己紹介をしよう。1行目に「わたしの名前は」、2行目に自分の名前を表示してね。（2行以上ならOK）',
      starter: 'print("わたしの名前は")\n',
      judge: { type: 'nonEmpty', minLines: 2 },
      hint: '2行目に print("自分の名前") を書き足そう。',
      answer: 'print("わたしの名前は")\nprint("タロウ")',
    },
    xp: { fill: 10, write: 20 },
  },
  {
    id: 'lv1-3',
    label: '1-3',
    title: '数字と文字のちがい',
    speaker: { emoji: '🧙', name: '村の長老' },
    explain: [
      'ふぉっふぉっ、今日はふしぎな術を見せよう。',
      '`print(3 + 5)` のように引用符なしで書くと、それは「数」。Pythonが計算して `8` を表示する。',
      '`print("3" + "5")` のように引用符でかこむと、それは「文字」。文字どうしの `+` は「つなげる」という意味じゃ。だから `35` になる。',
      '見た目は同じ「3」でも、引用符があるかないかで、まったく別ものなのじゃ。',
    ],
    example: {
      code: 'print(3 + 5)\nprint("3" + "5")',
      note: '1行目は計算して 8、2行目はつなげて 35 になるよ。',
    },
    fill: {
      prompt: '「35」と表示したい。空欄に入るのはどっち？（引用符つきで書いてね）',
      template: 'print(____ + "5")',
      judge: { type: 'exact', output: '35' },
      answer: ['"3"'],
    },
    write: {
      prompt: '1行目に 10 + 20 の計算結果（30）、2行目に "10" と "20" をつなげた結果（1020）を表示しよう。',
      starter: '',
      judge: { type: 'exact', output: '30\n1020' },
      hint: '1行目は print(10 + 20)、2行目は数字を引用符でかこんでつなげよう。',
      answer: 'print(10 + 20)\nprint("10" + "20")',
    },
    xp: { fill: 10, write: 20 },
  },
  {
    id: 'lv1-4',
    label: '1-4',
    title: 'HPを計算しよう',
    speaker: { emoji: '💂', name: '門番' },
    explain: [
      'おっと、ここから先はモンスターが出るぞ。HPの計算はできるか？',
      'Pythonでは、たし算は `+`、ひき算は `-`、かけ算は `*` を使う。',
      'HPが 100 で、30 のダメージを受けたら… `print(100 - 30)` で残りHPがわかる！',
    ],
    example: {
      code: 'print(100 - 30)\nprint(2 * 4)',
      note: 'かけ算は「×」ではなく「*」（アスタリスク）を使うよ。',
    },
    fill: {
      prompt: 'HP100の勇者が30のダメージを受けた。残りHPを表示しよう。',
      template: 'print(100 ____ 30)',
      judge: { type: 'exact', output: '70' },
      answer: ['-'],
    },
    write: {
      prompt: 'HP100の勇者が、薬草でHPを25回復したあと、40のダメージを受けた。残りHP（85）を1つの式で計算して表示しよう。',
      starter: '',
      judge: { type: 'exact', output: '85' },
      hint: 'print(100 + 25 - 40) のように、式は続けて書けるよ。',
      answer: 'print(100 + 25 - 40)',
    },
    xp: { fill: 10, write: 20 },
  },
  {
    id: 'lv1-5',
    label: '1-5',
    title: 'わり算の3兄弟',
    speaker: { emoji: '🧑‍🍳', name: '宿屋の主人' },
    explain: [
      'いらっしゃい！パンを仲間で分けるときは、わり算の3兄弟が役に立つよ。',
      '`/` はふつうのわり算。`7 / 2` は `3.5`（小数になる）。',
      '`//` は「何個ずつ分けられるか」。`7 // 2` は `3`（小数点以下は切り捨て）。',
      '`%` は「あまり」。`7 % 2` は `1`。7個を2人で分けると1個あまるね。',
    ],
    example: {
      code: 'print(7 / 2)\nprint(7 // 2)\nprint(7 % 2)',
      note: '同じ 7 と 2 でも、記号で答えが変わるよ。',
    },
    fill: {
      prompt: 'パン10個を3人で分けたときの「あまり」を表示しよう。',
      template: 'print(10 ____ 3)',
      judge: { type: 'exact', output: '1' },
      answer: ['%'],
    },
    write: {
      prompt: 'りんご17個を5人で分ける。1行目に「1人何個もらえるか」（3）、2行目に「いくつあまるか」（2）を表示しよう。',
      starter: '',
      judge: { type: 'exact', output: '3\n2' },
      hint: '1行目は // 、2行目は % を使おう。',
      answer: 'print(17 // 5)\nprint(17 % 5)',
    },
    xp: { fill: 10, write: 20 },
  },
  {
    id: 'lv1-boss',
    label: 'BOSS',
    title: 'ステータス画面をつくれ！',
    isBoss: true,
    speaker: { emoji: '👑', name: '王様' },
    explain: [
      'よくぞここまで来た、勇者よ！最後の試練じゃ。',
      '冒険の前に、自分のステータス画面を作ってみせよ。',
      '`print()` を3回使えば、3行のステータス画面になる。',
      '「名前：」「Lv：」「HP：」の3行じゃ。コロン（：）は全角でも半角でもかまわん。',
    ],
    example: {
      code: 'print("名前：スライム")\nprint("Lv：1")\nprint("HP：" + "8")',
      note: '文字どうしを + でつなげて表示することもできるよ。',
    },
    fill: {
      prompt: '空欄をうめて、ステータス画面を完成させよう。',
      template: 'print("名前：____")\nprint("Lv：____")\nprint("HP：____")',
      judge: {
        type: 'lines',
        patterns: ['^名前[:：].+$', '^Lv[:：]\\s*\\d+$', '^HP[:：]\\s*\\d+$'],
        sample: '名前：ユウシャ\nLv：1\nHP：100',
      },
      answer: ['ユウシャ（好きな名前）', '1（数字）', '100（数字）'],
    },
    write: {
      prompt: '何もないところから、自分の勇者のステータス画面を書こう。1行目「名前：（好きな名前）」、2行目「Lv：（数字）」、3行目「HP：（数字）」。',
      starter: '',
      judge: {
        type: 'lines',
        patterns: ['^名前[:：].+$', '^Lv[:：]\\s*\\d+$', '^HP[:：]\\s*\\d+$'],
        sample: '名前：ユウシャ\nLv：5\nHP：120',
      },
      hint: 'print("名前：ユウシャ") のように、3行それぞれ print を書こう。Lv と HP のあとは数字だけにしてね。',
      answer: 'print("名前：ユウシャ")\nprint("Lv：5")\nprint("HP：120")',
    },
    xp: { fill: 10, write: 50 },
  },
];
