import { useMemo } from 'react';
import { runReactions, type GrowthStage } from '../data/character';
import type { HintRule } from '../data/hints';
import { CharacterSvg } from './Character';
import type { RunResult } from '../lib/pyodide';

export type RunStatus = 'idle' | 'loading' | 'running' | 'done' | 'failed';

interface Props {
  status: RunStatus;
  result: RunResult | null;
  verdict?: { ok: boolean; reason?: string } | null;
  hints?: HintRule[];
  /** 指定すると、正解・不正解にキャラが反応する */
  growth?: GrowthStage;
}

export function OutputPanel({ status, result, verdict, hints = [], growth }: Props) {
  const mood: 'happy' | 'sad' | null = result?.error ? 'sad' : verdict ? (verdict.ok ? 'happy' : 'sad') : null;
  const line = useMemo(() => {
    if (!mood) return '';
    const list = runReactions[mood];
    return list[Math.floor(Math.random() * list.length)];
    // 実行結果が変わるたびに選び直す
  }, [mood, result]);
  if (status === 'idle') return null;
  if (status === 'loading')
    return <div className="output muted">🐍 Pythonを準備中…（はじめての実行は少し時間がかかります）</div>;
  if (status === 'running') return <div className="output muted">実行中…</div>;
  if (status === 'failed')
    return (
      <div className="output error-box">
        Pythonの読み込みに失敗しました。通信状況を確認して、もう一度「実行」を押してください。
      </div>
    );
  if (!result) return null;

  return (
    <div className="output-area">
      <div className="output-title">実行結果</div>
      <pre className="output">{result.stdout || (result.error ? '' : '（何も表示されませんでした）')}</pre>
      {result.error && <pre className="output error-box">{result.error}</pre>}
      {hints.map((h) => (
        <div className="hint" key={h.id}>
          <div className="hint-title">💡 {h.title}</div>
          <div>{h.message}</div>
        </div>
      ))}
      {verdict && !result.error && (
        <div className={`verdict ${verdict.ok ? 'ok' : 'ng'}`}>
          {verdict.ok ? '⭕ 正解！' : `❌ おしい！ ${verdict.reason ?? ''}`}
        </div>
      )}
      {growth && mood && (
        <div className={`reaction ${mood}`}>
          <div className={`character-body mood-${mood}`}>
            <CharacterSvg growth={growth} mood={mood} size={64} />
          </div>
          <div className="reaction-line">{line}</div>
        </div>
      )}
    </div>
  );
}
