import { useRef } from 'react';

/** スマホで打ちにくい記号をワンタップで入れるボタン */
const KEYS = ['→字下げ', '改行', 'print()', '"', '(', ')', '=', ':', '+', '-', '*', '/', '%', '<', '>', 'f""', '{', '}', '[', ']', ',', '_']
const INDENT = '    ';

/** 改行したときに入れる字下げ（前の行に合わせ、「:」で終わる行の次は1段深くする） */
function nextIndent(before: string): string {
  const line = before.slice(before.lastIndexOf('\n') + 1);
  const base = line.match(/^ */)![0];
  return /:\s*$/.test(line) ? base + INDENT : base;
};

interface Props {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}

export function CodeEditor({ value, onChange, rows = 6 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const insert = (key: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const text = key === '改行' ? '\n' + nextIndent(value.slice(0, start)) : key === '→字下げ' ? INDENT : key;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);
    // print() や f"" は内側にカーソルを置く
    const caret = start + (key === 'print()' || key === 'f""' ? text.length - 1 : text.length);
    onChange(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="editor">
      <textarea
        ref={ref}
        className="code-input"
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // 日本語の変換を確定する Enter では動かさない
          if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          insert('改行');
        }}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        placeholder={'ここにコードを書こう\n例：print("こんにちは")'}
        aria-label="コード入力"
      />
      <div className="keys">
        {KEYS.map((k) => (
          <button key={k} type="button" className="key" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
