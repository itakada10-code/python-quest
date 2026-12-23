// 全ステージの例・穴埋めの答え・お手本を、本物のPython（Pyodide）で動かして確かめる。
import { loadPyodide, type PyodideInterface } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { stages } from '../data/stages';
import { BLANK } from '../data/types';
import { HARNESS } from '../lib/harness';
import { findHints } from '../lib/hints';
import { judgeOutput, judgeWrite } from '../lib/judge';

let py: PyodideInterface;
beforeAll(async () => {
  py = await loadPyodide();
  py.runPython(HARNESS);
}, 60_000);

function run(code: string, inputs: string[] = [], limit = 3): [string, string | null | undefined] {
  return py.globals.get('__pq_run')(code, py.toPy(inputs), limit).toJs();
}

describe.each(stages.map((s) => [s.id, s] as const))('%s', (_id, s) => {
  it('例がエラーなく動く', () => {
    const [out, err] = run(s.example.code, s.inputs);
    expect(err ?? null).toBeNull();
    expect(out).not.toBe('');
  });
  it('穴埋めの答えが正解になる', () => {
    const answers = s.fill.answer.map((a) => a.replace(/（.*）$/, ''));
    const code = s.fill.template.split(BLANK).reduce((acc, p, i) => acc + p + (answers[i] ?? ''), '');
    const [out, err] = run(code, s.inputs);
    expect(err ?? null).toBeNull();
    expect(judgeOutput(s.fill.judge, out)).toEqual({ ok: true });
  });
  it('お手本が正解になり、最初のコードのままでは不正解', () => {
    const [out, err] = run(s.write.answer, s.inputs);
    expect(err ?? null).toBeNull();
    expect(judgeWrite(s.write, s.write.answer, out)).toEqual({ ok: true });
    const [out2, err2] = run(s.write.starter, s.inputs);
    expect(!err2 && judgeWrite(s.write, s.write.starter, out2).ok).toBe(false);
  });
});

describe('実行の仕組み', () => {
  const ids = (code: string, inputs: string[] = []) => findHints(code, run(code, inputs, 0.3)[1] ?? null).map((h) => h.id);
  it('無限ループを止めて、そのあとも動く', () => {
    expect(ids('while True:\n    pass')).toEqual(['time-limit']);
    expect(ids('while True: pass')).toEqual(['time-limit']);
    expect(ids('while True:\n    try:\n        x = 1\n    except:\n        pass')).toEqual(['time-limit']);
    expect(run('print(1)')[0]).toBe('1\n');
  });
  it('よくあるまちがいに、合ったヒントを出す', () => {
    expect(ids('if 1 > 0\n    print("a")')).toEqual(['missing-colon']);
    expect(ids('a = 1\nif a = 1:\n    print("a")')).toEqual(['if-assign']);
    expect(ids('for i in range(3):\nprint(i)')).toEqual(['need-indent']);
    expect(ids('a = 1\n  print(a)')).toEqual(['indent']);
    expect(ids('if 1 > 0：\n    print("a")')).toEqual(['zenkaku-symbol']);
    expect(ids('a = [1]\nprint(a[1])')).toEqual(['index']);
    expect(ids('a = {}\nprint(a["x"])')).toEqual(['key']);
    expect(ids('int(input())', ['abc'])).toEqual(['int-value']);
    expect(ids('input()')).toEqual(['eof']);
    expect(ids('n = input()\nprint(n + 1)', ['5'])).toEqual(['str-plus-int']);
  });
  it('出力が合っていても、お題の書き方でなければ教える', () => {
    const s = stages.find((x) => x.id === 'lv4-1')!;
    const code = 'print(0)\nprint(1)\nprint(2)\nprint(3)\nprint(4)';
    expect(judgeWrite(s.write, code, run(code)[0]).ok).toBe(false);
  });
});
