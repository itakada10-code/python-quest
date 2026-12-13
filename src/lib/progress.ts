import { CHICK_XP, XP_PER_LEVEL, type GrowthStage } from '../data/character';
import type { Stage } from '../data/types';
import { daysBetween } from './date';
import type { SaveData, StepPart } from './storage';

export function isCleared(save: SaveData, stageId: string): boolean {
  return !!save.stages[stageId]?.write;
}

export function isUnlocked(save: SaveData, stages: Stage[], index: number): boolean {
  return index === 0 || isCleared(save, stages[index - 1].id);
}

export function growthOf(save: SaveData, stages: Stage[]): GrowthStage {
  const boss = stages.find((s) => s.isBoss);
  if (boss && isCleared(save, boss.id)) return 'adult';
  if (save.xp >= CHICK_XP) return 'chick';
  return 'egg';
}

export function levelOf(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

/** 経験値バー：今のLv内での進み具合 */
export function xpBar(xp: number): { current: number; max: number; ratio: number } {
  const current = xp % XP_PER_LEVEL;
  return { current, max: XP_PER_LEVEL, ratio: current / XP_PER_LEVEL };
}

/** 画面に出すストリーク（昨日より前で止まっていたら 0） */
export function currentStreak(save: SaveData, today: string): number {
  const last = save.streak.lastDate;
  if (!last) return 0;
  return daysBetween(last, today) <= 1 ? save.streak.count : 0;
}

/** 学習した日を記録してストリークを更新 */
export function touchStreak(streak: SaveData['streak'], today: string): SaveData['streak'] {
  if (streak.lastDate === today) return streak;
  const diff = streak.lastDate ? daysBetween(streak.lastDate, today) : Infinity;
  const count = diff === 1 ? streak.count + 1 : 1;
  return { count, best: Math.max(streak.best, count), lastDate: today };
}

/** 正解を記録する。経験値は各パート初回のみ */
export function recordCorrect(
  save: SaveData,
  stage: Stage,
  part: StepPart,
  today: string,
): { save: SaveData; gained: number } {
  const prev = save.stages[stage.id] ?? {};
  const first = !prev[part];
  const gained = first ? stage.xp[part] : 0;
  return {
    gained,
    save: {
      ...save,
      xp: save.xp + gained,
      stages: { ...save.stages, [stage.id]: { ...prev, [part]: true } },
      streak: touchStreak(save.streak, today),
    },
  };
}
