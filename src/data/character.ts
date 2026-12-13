// 育成キャラの設定（成長段階・セリフ・数値）。絵は components/Character.tsx のSVG（オリジナルデザイン）。

export type GrowthStage = 'egg' | 'chick' | 'adult';
/** 表情：ふつう / うれしい（正解） / しょんぼり（不正解・エラー） / びっくり（進化） */
export type Mood = 'normal' | 'happy' | 'sad' | 'surprised';

export const DEFAULT_CHARACTER_NAME = 'ピヨ';

/** ヒナになるのに必要な経験値 */
export const CHICK_XP = 30;
/** キャラのLv：この経験値ごとに1上がる（表示用） */
export const XP_PER_LEVEL = 20;

export const growthInfo: Record<
  GrowthStage,
  { label: string; idle: string[] }
> = {
  egg: {
    label: 'たまご',
    idle: ['……（なかで何かが動いた気がする）', 'コトコト…', '（ほんのりあたたかい）'],
  },
  chick: {
    label: 'ヒナ',
    idle: ['ぴぃ！', 'つぎのステージ、いっしょにいこ…！', 'おなかすいた…コードたべたい', 'ぴよ…（ねむい）'],
  },
  adult: {
    label: '成体',
    idle: ['ぴよっ！いっしょに冒険しよう！', 'Lv2の世界も楽しみだね', 'ぼくたち最強コンビ！'],
  },
};

/** クリア画面でのキャラの反応 */
export const clearReactions: Record<GrowthStage, string[]> = {
  egg: ['（たまごがうれしそうにゆれた！）', '（ピキッ…ひびが入った音がした？）'],
  chick: ['ぴぃぴぃ！すごいすごい！', 'やった〜！ごちそうさま！', 'その調子…！'],
  adult: ['ぴよーっ！さすがだね！', 'いいコードだった！'],
};

export const evolutionMessages: Record<Exclude<GrowthStage, 'egg'>, string> = {
  chick: 'たまごが割れて、ヒナが生まれた！',
  adult: 'ボスをたおして、ヒナが立派な成体に育った！',
};

export const noXpMessage = '（このステージの経験値はもう受けとっているよ。復習えらい！）';

/** ステージ中の小さなリアクション（正解・不正解のとき） */
export const runReactions: Record<'happy' | 'sad', string[]> = {
  happy: ['やった〜！', 'せいかい…！', 'すごい…！', 'ぴぃ！'],
  sad: ['う…ちがったみたい…', 'だいじょうぶ、もう一回…！', 'ヒントを見てみよ…', 'ぴえ…'],
};
