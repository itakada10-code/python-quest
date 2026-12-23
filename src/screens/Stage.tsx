import { useEffect, useState } from 'react';
import { AskClaude } from '../components/AskClaude';
import { CodeEditor } from '../components/CodeEditor';
import { OutputPanel } from '../components/OutputPanel';
import { RichText } from '../components/RichText';
import { StepIndicator } from '../components/StepIndicator';
import { useRunner } from '../components/useRunner';
import type { GrowthStage } from '../data/character';
import { BLANK, type Stage as StageData } from '../data/types';
import { findHints } from '../lib/hints';
import { expectedPreview, judgeOutput, judgeWrite, type JudgeResult } from '../lib/judge';
import { loadPython } from '../lib/pyodide';
import type { StepPart } from '../lib/storage';

interface Props {
  stage: StageData;
  growth: GrowthStage;
  done: { fill?: boolean; write?: boolean };
  /** 正解を記録し、獲得した経験値を返す */
  onCorrect: (part: StepPart) => number;
  onClear: (gainedTotal: number) => void;
  onBack: () => void;
}

export function Stage({ stage, growth, done, onCorrect, onClear, onBack }: Props) {
  const [step, setStep] = useState(0);
  const [gainedTotal, setGainedTotal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const runner = useRunner();

  // 説明を読んでいるあいだに Python を先読みしておく
  useEffect(() => {
    loadPython().catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    runner.reset();
  }, [step, runner.reset]);

  const gain = (part: StepPart) => {
    const g = onCorrect(part);
    if (g > 0) {
      setGainedTotal((t) => t + g);
      setToast(`+${g} EXP`);
      window.setTimeout(() => setToast(null), 1800);
    }
  };

  const stepDone = [step > 0, step > 1, !!done.fill, !!done.write];

  return (
    <div className="screen stage">
      <header className="stage-header">
        <button type="button" className="back" onClick={onBack} aria-label="ホームにもどる">
          ← ホーム
        </button>
        <div className="stage-heading">
          <span className={`badge ${stage.isBoss ? 'boss' : ''}`}>{stage.label}</span>
          {stage.title}
        </div>
      </header>
      <StepIndicator step={step} done={stepDone} />

      {step === 0 && <ExplainStep stage={stage} onNext={() => setStep(1)} />}
      {step === 1 && <ExampleStep stage={stage} runner={runner} onNext={() => setStep(2)} />}
      {step === 2 && (
        <FillStep
          stage={stage}
          growth={growth}
          runner={runner}
          alreadyDone={!!done.fill}
          onCorrect={() => gain('fill')}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <WriteStep
          stage={stage}
          growth={growth}
          runner={runner}
          onCorrect={() => gain('write')}
          onClear={() => onClear(gainedTotal)}
        />
      )}

      {step > 0 && (
        <button type="button" className="link-button prev-step" onClick={() => setStep(step - 1)}>
          ← 前の段階にもどる
        </button>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/** input() を使うステージで、打ちこまれる文字を見せる */
function InputsNote({ inputs }: { inputs?: string[] }) {
  if (!inputs) return null;
  return (
    <div className="inputs-note">
      ⌨️ 入力される文字：
      {inputs.map((v, i) => (
        <code key={i}>{v}</code>
      ))}
    </div>
  );
}

type Runner = ReturnType<typeof useRunner>;

function ExplainStep({ stage, onNext }: { stage: StageData; onNext: () => void }) {
  return (
    <section className="card">
      <div className="speaker">
        <span className="speaker-emoji">{stage.speaker.emoji}</span>
        <span className="speaker-name">{stage.speaker.name}</span>
      </div>
      {stage.explain.map((line, i) => (
        <p className="bubble" key={i}>
          <RichText text={line} />
        </p>
      ))}
      <button type="button" className="primary" onClick={onNext}>
        例を見る ▶
      </button>
      <AskClaude stage={stage} step="説明" />
    </section>
  );
}

function ExampleStep({ stage, runner, onNext }: { stage: StageData; runner: Runner; onNext: () => void }) {
  return (
    <section className="card">
      <h3>例を見てみよう</h3>
      <pre className="code-block">{stage.example.code}</pre>
      <p className="note">{stage.example.note}</p>
      <InputsNote inputs={stage.inputs} />
      <button type="button" className="run" onClick={() => runner.run(stage.example.code, stage.inputs)}>
        ▶ 実行してみる
      </button>
      <OutputPanel status={runner.status} result={runner.result} />
      <AskClaude stage={stage} step="例を見る" code={stage.example.code} result={runner.result} />
      <button type="button" className="primary" onClick={onNext}>
        穴埋め問題へ ▶
      </button>
    </section>
  );
}

function FillStep({
  stage,
  growth,
  runner,
  alreadyDone,
  onCorrect,
  onNext,
}: {
  stage: StageData;
  growth: GrowthStage;
  runner: Runner;
  alreadyDone: boolean;
  onCorrect: () => void;
  onNext: () => void;
}) {
  const pieces = stage.fill.template.split(BLANK);
  const [values, setValues] = useState<string[]>(() => Array(pieces.length - 1).fill(''));
  const [verdict, setVerdict] = useState<JudgeResult | null>(null);
  const [code, setCode] = useState('');
  const [misses, setMisses] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const assemble = () => pieces.reduce((acc, p, i) => acc + p + (i < values.length ? values[i] : ''), '');

  const run = async () => {
    const c = assemble();
    setCode(c);
    setVerdict(null);
    const r = await runner.run(c, stage.inputs);
    if (!r) return;
    if (r.error) {
      setMisses((m) => m + 1);
      return;
    }
    const v = judgeOutput(stage.fill.judge, r.stdout);
    setVerdict(v);
    if (v.ok) {
      if (!solved) onCorrect();
      setSolved(true);
    } else setMisses((m) => m + 1);
  };

  return (
    <section className="card">
      <h3>穴埋め問題</h3>
      <p className="prompt">{stage.fill.prompt}</p>
      <pre className="code-block fill">
        {pieces.map((p, i) => (
          <span key={i}>
            {p}
            {i < values.length && (
              <input
                className="blank"
                value={values[i]}
                size={Math.max(3, [...values[i]].length * 2 + 1)}
                onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                aria-label={`空欄${i + 1}`}
              />
            )}
          </span>
        ))}
      </pre>
      <InputsNote inputs={stage.inputs} />
      <button type="button" className="run" onClick={run}>
        ▶ 実行
      </button>
      <OutputPanel
        status={runner.status}
        result={runner.result}
        verdict={verdict}
        hints={runner.result ? findHints(code, runner.result.error) : []}
        growth={growth}
      />
      {misses >= 2 && !solved && !showAnswer && (
        <button type="button" className="link-button" onClick={() => setShowAnswer(true)}>
          答えを見る
        </button>
      )}
      {showAnswer && (
        <div className="hint">
          <div className="hint-title">📖 答え</div>
          {stage.fill.answer.map((a, i) => (
            <div key={i}>
              {stage.fill.answer.length > 1 ? `空欄${i + 1}：` : ''}
              <code>{a}</code>
            </div>
          ))}
        </div>
      )}
      <AskClaude stage={stage} step="穴埋め" code={assemble()} result={runner.result} />
      <button type="button" className="primary" disabled={!solved && !alreadyDone} onClick={onNext}>
        {solved || alreadyDone ? '自分で書いてみる ▶' : '正解すると次へ進めるよ'}
      </button>
    </section>
  );
}

function WriteStep({
  stage,
  growth,
  runner,
  onCorrect,
  onClear,
}: {
  stage: StageData;
  growth: GrowthStage;
  runner: Runner;
  onCorrect: () => void;
  onClear: () => void;
}) {
  const [code, setCode] = useState(stage.write.starter);
  const [ranCode, setRanCode] = useState('');
  const [verdict, setVerdict] = useState<JudgeResult | null>(null);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [misses, setMisses] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const expected = expectedPreview(stage.write.judge);

  const run = async () => {
    setRanCode(code);
    setVerdict(null);
    const r = await runner.run(code, stage.inputs);
    if (!r) return;
    if (r.error) {
      setMisses((m) => m + 1);
      return;
    }
    const v = judgeWrite(stage.write, code, r.stdout);
    setVerdict(v);
    if (!v.ok) setMisses((m) => m + 1);
    if (v.ok && !solved) {
      setSolved(true);
      onCorrect();
    }
  };

  return (
    <section className="card">
      <h3>{stage.isBoss ? '👑 ボス戦：自分で書こう' : '自分でコードを書こう'}</h3>
      <p className="prompt">{stage.write.prompt}</p>
      {expected && (
        <>
          <div className="output-title">こう表示されればOK</div>
          <pre className="output expected">{expected}</pre>
        </>
      )}
      <InputsNote inputs={stage.inputs} />
      <CodeEditor value={code} onChange={setCode} />
      <button type="button" className="run" onClick={run} disabled={!code.trim()}>
        ▶ 実行
      </button>
      <OutputPanel
        status={runner.status}
        result={runner.result}
        verdict={verdict}
        hints={runner.result ? findHints(ranCode, runner.result.error) : []}
        growth={growth}
      />
      {!solved &&
        (showHint ? (
          <div className="hint">
            <div className="hint-title">💡 ヒント</div>
            {stage.write.hint}
          </div>
        ) : (
          <button type="button" className="link-button" onClick={() => setShowHint(true)}>
            ヒントを見る
          </button>
        ))}
      {misses >= 3 && !solved && !showAnswer && (
        <button type="button" className="link-button" onClick={() => setShowAnswer(true)}>
          お手本を見る
        </button>
      )}
      {showAnswer && !solved && (
        <div className="hint">
          <div className="hint-title">📖 お手本（見ながら、自分の手で打ってみよう）</div>
          <pre className="code-block">{stage.write.answer}</pre>
        </div>
      )}
      <AskClaude stage={stage} step="自分で書く" code={code} result={runner.result} />
      {solved && (
        <button type="button" className="primary clear-button" onClick={onClear}>
          {stage.isBoss ? '🏆 ボス撃破！' : '🎉 ステージクリア！'}
        </button>
      )}
    </section>
  );
}
