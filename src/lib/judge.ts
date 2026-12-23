import type { Judge, Stage } from '../data/types';
import { wrongOutputHints } from '../data/hints';

export interface JudgeResult {
  ok: boolean;
  /** 不正解のときの理由（やさしい日本語） */
  reason?: string;
}

/** 行末の空白と、最後の改行を取りのぞいて行に分ける */
export function normalizeLines(text: string): string[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/[ \t]+$/, ''));
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function compareLines(expected: string[], actual: string[]): JudgeResult {
  if (actual.length === 0) return { ok: false, reason: wrongOutputHints.empty };
  if (actual.length < expected.length)
    return { ok: false, reason: wrongOutputHints.tooFewLines(expected.length, actual.length) };
  if (actual.length > expected.length)
    return { ok: false, reason: wrongOutputHints.tooManyLines(expected.length, actual.length) };
  for (let i = 0; i < expected.length; i++) {
    if (expected[i] !== actual[i]) {
      const squash = (s: string) => s.replace(/[\s　]/g, '');
      if (squash(expected[i]) === squash(actual[i])) return { ok: false, reason: wrongOutputHints.spaces };
      return { ok: false, reason: wrongOutputHints.lineDiff(i + 1) };
    }
  }
  return { ok: true };
}

export function judgeOutput(judge: Judge, stdout: string): JudgeResult {
  const actual = normalizeLines(stdout);
  switch (judge.type) {
    case 'exact':
      return compareLines(normalizeLines(judge.output), actual);
    case 'nonEmpty': {
      const min = judge.minLines ?? 1;
      const nonBlank = actual.filter((l) => l.trim() !== '');
      if (nonBlank.length === 0) return { ok: false, reason: wrongOutputHints.empty };
      if (nonBlank.length < min)
        return { ok: false, reason: wrongOutputHints.tooFewLines(min, nonBlank.length) };
      return { ok: true };
    }
    case 'lines': {
      const n = judge.patterns.length;
      if (actual.length === 0) return { ok: false, reason: wrongOutputHints.empty };
      if (actual.length < n) return { ok: false, reason: wrongOutputHints.tooFewLines(n, actual.length) };
      if (actual.length > n) return { ok: false, reason: wrongOutputHints.tooManyLines(n, actual.length) };
      for (let i = 0; i < n; i++) {
        if (!new RegExp(judge.patterns[i]).test(actual[i]))
          return { ok: false, reason: wrongOutputHints.lineDiff(i + 1) };
      }
      return { ok: true };
    }
  }
}

/** 「自分で書く」の判定：出力が合っていて、お題の書き方も使っていれば正解 */
export function judgeWrite(write: Stage['write'], code: string, stdout: string): JudgeResult {
  const v = judgeOutput(write.judge, stdout);
  if (!v.ok) return v;
  const source = code.replace(/^\s*#.*$/gm, '');
  const missing = write.mustUse?.find((m) => !new RegExp(m.pattern).test(source));
  return missing ? { ok: false, reason: `表示は合っているよ！${missing.message}` } : v;
}

/** 画面に「期待する出力」として見せる文字列 */
export function expectedPreview(judge: Judge): string | null {
  if (judge.type === 'exact') return judge.output;
  if (judge.type === 'lines') return `${judge.sample}\n（例）`;
  return null;
}
