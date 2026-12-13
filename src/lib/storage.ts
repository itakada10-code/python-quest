import { DEFAULT_CHARACTER_NAME } from '../data/character';

const KEY = 'python-quest/save';
export const SAVE_VERSION = 1;

export type StepPart = 'fill' | 'write';

export interface SaveData {
  version: number;
  characterName: string;
  xp: number;
  /** ステージごとの正解済みパート */
  stages: Record<string, { fill?: boolean; write?: boolean }>;
  streak: { count: number; best: number; lastDate: string | null };
}

export function newSave(): SaveData {
  return {
    version: SAVE_VERSION,
    characterName: DEFAULT_CHARACTER_NAME,
    xp: 0,
    stages: {},
    streak: { count: 0, best: 0, lastDate: null },
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return newSave();
    const data = JSON.parse(raw) as Partial<SaveData>;
    // 将来バージョンが上がったら、ここで移行処理を書く
    return { ...newSave(), ...data, streak: { ...newSave().streak, ...data.streak } };
  } catch {
    return newSave();
  }
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // プライベートブラウズなどで保存できない場合は、そのまま続ける
  }
}

export function clearSave(): void {
  localStorage.removeItem(KEY);
}
