// ワールド（Lv）の一覧。問題文は worlds/lv◯.ts に、Lvごとに分けて書く。
import type { Stage, World } from './types';
import { lv1 } from './worlds/lv1';
import { lv2 } from './worlds/lv2';
import { lv3 } from './worlds/lv3';
import { lv4 } from './worlds/lv4';
import { lv5 } from './worlds/lv5';
import { lv6 } from './worlds/lv6';

export const worlds: World[] = [
  { id: 'lv1', title: 'Lv1 はじまりの村', topic: '文字を出す・計算する', stages: lv1 },
  { id: 'lv2', title: 'Lv2 変数の森', topic: '変数・入力', stages: lv2 },
  { id: 'lv3', title: 'Lv3 分かれ道の洞窟', topic: '条件分岐（if）', stages: lv3 },
  { id: 'lv4', title: 'Lv4 くり返しの塔', topic: 'くり返し（for・while）', stages: lv4 },
  { id: 'lv5', title: 'Lv5 道具屋の町', topic: 'リスト・辞書', stages: lv5 },
  { id: 'lv6', title: 'Lv6 魔法の神殿', topic: '関数・エラー対応', stages: lv6 },
];

/** 全ステージを順番に並べたもの（前のステージをクリアすると次が開く） */
export const stages: Stage[] = worlds.flatMap((w) => w.stages);
