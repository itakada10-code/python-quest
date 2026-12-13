import { useRef } from 'react';

/** スマホで打ちにくい記号をワンタップで入れるボタン */
const KEYS = ['print()', '"', '(', ')', '+', '-', '*', '/', '//', '%', '：', '改行'];

interface Props {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}

export function CodeEditor({ value, onChange, rows = 6 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const insert = (key: string) => {
    const el = ref.current;
    const text = key === '改行' ? '\n' : key;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);
    // print() はカッコの内側にカーソルを置く
    const caret = start + (key === 'print()' ? text.length - 1 : text.length);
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
