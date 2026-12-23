import { useState } from 'react';
import type { Stage } from '../data/types';
import type { RunResult } from '../lib/pyodide';
import { buildQuestion } from '../lib/question';

interface Props {
  stage: Stage;
  step: string;
  code?: string;
  result?: RunResult | null;
}

/** 問題・コード・エラーをまとめた質問文を作って、コピーする */
export function AskClaude({ stage, step, code, result }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = buildQuestion(stage, step, code, result);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false); // コピーできない環境では、下の欄を長押しして選んでもらう
    }
  };

  if (!open)
    return (
      <div className="ask">
        <button type="button" className="link-button" onClick={() => { setOpen(true); void copy(); }}>
          🙋 わからない…Claudeに聞く
        </button>
      </div>
    );

  return (
    <div className="ask">
      <p className="ask-note">
        {copied ? '✅ 質問文をコピーしたよ。Claudeのチャットに貼って送ってね。' : '下の質問文を長押しして全部選び、コピーしてClaudeに送ってね。'}
        <br />
        音声なら「クエストの{stage.isBoss ? `Lv${stage.id.slice(2, 3)}のボス` : stage.label.replace('-', 'の')}がわからない」と話しかけてもOK。
      </p>
      <textarea className="ask-text" readOnly rows={5} value={text} onFocus={(e) => e.target.select()} aria-label="Claudeへの質問文" />
      <button type="button" className="link-button" onClick={() => setOpen(false)}>
        とじる
      </button>
    </div>
  );
}
