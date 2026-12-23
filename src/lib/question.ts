import type { Stage } from '../data/types';
import type { RunResult } from './pyodide';

/** Claudeに貼りつける質問文を作る（これだけ読めば状況がわかる形にする） */
export function buildQuestion(stage: Stage, step: string, code?: string, result?: RunResult | null): string {
  const lines = [
    '「パイソン育成クエスト」でPythonを勉強している初心者です。わからないところを、やさしい言葉で教えてください。すぐに答えを言わず、まずヒントをください。',
    '',
    `【ステージ】${stage.label} ${stage.title}（${step}）`,
  ];
  if (step === '説明') lines.push(`【説明】\n${stage.explain.join('\n')}`);
  if (step === '穴埋め') lines.push(`【問題】${stage.fill.prompt}`);
  if (step === '自分で書く') lines.push(`【問題】${stage.write.prompt}`);
  if (stage.inputs) lines.push(`【入力される文字】${stage.inputs.join('、')}`);
  if (code?.trim()) lines.push(`【コード】\n${code}`);
  if (result?.stdout) lines.push(`【実行結果】\n${result.stdout.trimEnd()}`);
  if (result?.error) lines.push(`【エラー】\n${result.error.trimEnd()}`);
  return lines.join('\n');
}
