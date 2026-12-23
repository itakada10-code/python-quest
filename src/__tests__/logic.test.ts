import { describe, expect, it } from 'vitest';
import { stages } from '../data/stages';
import { BLANK } from '../data/types';
import { daysBetween } from '../lib/date';
import { findHints, looksLikePrintTypo } from '../lib/hints';
import { judgeOutput } from '../lib/judge';
import { currentStreak, growthOf, isUnlocked, recordCorrect, touchStreak } from '../lib/progress';
import { newSave } from '../lib/storage';

const ids = (code: string, err: string) => findHints(code, err).map((h) => h.id);

describe('judgeOutput', () => {
  it('exact: 最後の改行・行末空白は無視', () => {
    expect(judgeOutput({ type: 'exact', output: '8\n35' }, '8  \n35\n').ok).toBe(true);
    expect(judgeOutput({ type: 'exact', output: '8\n35' }, '8\n').ok).toBe(false);
    expect(judgeOutput({ type: 'exact', output: '70' }, '').reason).toContain('何も表示');
  });
  it('exact: 空白ちがいを教える', () => {
    expect(judgeOutput({ type: 'exact', output: 'こんにちは' }, 'こん にちは\n').reason).toContain('空白');
  });
  it('nonEmpty', () => {
    expect(judgeOutput({ type: 'nonEmpty' }, 'タロウ\n').ok).toBe(true);
    expect(judgeOutput({ type: 'nonEmpty', minLines: 2 }, 'タロウ\n').ok).toBe(false);
  });
  it('lines: ボスのステータス画面', () => {
    const boss = stages.find((s) => s.isBoss)!;
    expect(judgeOutput(boss.write.judge, '名前：ユウシャ\nLv：5\nHP：120\n').ok).toBe(true);
    expect(judgeOutput(boss.write.judge, '名前:ゆうしゃ\nLv: 5\nHP:120\n').ok).toBe(true);
    expect(judgeOutput(boss.write.judge, '名前：ユウシャ\nLv：ご\nHP：120\n').ok).toBe(false);
    expect(judgeOutput(boss.write.judge, '名前：ユウシャ\nLv：5\n').ok).toBe(false);
  });
});

describe('findHints', () => {
  it('引用符の閉じ忘れ', () => {
    expect(ids('print("abc)', 'SyntaxError: unterminated string literal (detected at line 1)')).toContain('unclosed-quote');
  });
  it('全角スペース・全角カッコ', () => {
    expect(ids('print("a")　', "SyntaxError: invalid non-printable character U+3000")).toContain('zenkaku-space');
    expect(ids('print（"a"）', "SyntaxError: invalid character '（' (U+FF08)")).toContain('zenkaku-paren');
  });
  it('文字列の中の全角カッコでは誤ヒントを出さない', () => {
    expect(ids('print("（笑）") x', 'NameError: name \'x\' is not defined')).not.toContain('zenkaku-paren');
  });
  it('printのスペルミスと大文字', () => {
    expect(ids('pirnt("a")', "NameError: name 'pirnt' is not defined")).toEqual(['print-typo']);
    expect(ids('prnt("a")', "NameError: name 'prnt' is not defined")).toEqual(['print-typo']);
    expect(ids('Print("a")', "NameError: name 'Print' is not defined")).toEqual(['print-capital']);
    expect(looksLikePrintTypo('hello')).toBe(false);
  });
  it('引用符のかこみ忘れ', () => {
    expect(ids('print(こんにちは)', "NameError: name 'こんにちは' is not defined")).toEqual(['name-error']);
  });
  it('エラーがなければヒントなし', () => {
    expect(findHints('print("a")', null)).toEqual([]);
  });
});

describe('progress', () => {
  it('経験値は初回のみ・成長段階', () => {
    let save = newSave();
    let r = recordCorrect(save, stages[0], 'fill', '2026-12-11');
    expect(r.gained).toBe(10);
    r = recordCorrect(r.save, stages[0], 'fill', '2026-12-11');
    expect(r.gained).toBe(0);
    save = r.save;
    expect(growthOf(save, stages)).toBe('egg');
    save = recordCorrect(save, stages[0], 'write', '2026-12-11').save;
    expect(save.xp).toBe(30);
    expect(growthOf(save, stages)).toBe('chick');
    expect(isUnlocked(save, stages, 1)).toBe(true);
    expect(isUnlocked(save, stages, 2)).toBe(false);
    const boss = stages.find((s) => s.isBoss)!;
    save = recordCorrect(save, boss, 'write', '2026-12-11').save;
    expect(growthOf(save, stages)).toBe('adult');
  });
  it('ストリーク', () => {
    let s = touchStreak({ count: 0, best: 0, lastDate: null }, '2026-12-30');
    expect(s.count).toBe(1);
    s = touchStreak(s, '2026-12-30');
    expect(s.count).toBe(1);
    s = touchStreak(s, '2026-12-31');
    s = touchStreak(s, '2027-01-01'); // 年またぎ
    expect(s).toEqual({ count: 3, best: 3, lastDate: '2027-01-01' });
    s = touchStreak(s, '2027-01-03');
    expect(s.count).toBe(1);
    expect(s.best).toBe(3);
    const save = { ...newSave(), streak: { count: 5, best: 5, lastDate: '2027-01-01' } };
    expect(currentStreak(save, '2027-01-02')).toBe(5);
    expect(currentStreak(save, '2027-01-03')).toBe(0);
    expect(daysBetween('2027-02-28', '2027-03-01')).toBe(1);
  });
});

describe('stages data', () => {
  it('ID重複なし・穴埋めの空欄数と答えの数が一致', () => {
    expect(new Set(stages.map((s) => s.id)).size).toBe(stages.length);
    for (const s of stages) {
      expect(s.fill.template.split(BLANK).length - 1).toBe(s.fill.answer.length);
    }
  });
});
