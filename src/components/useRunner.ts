import { useCallback, useRef, useState } from 'react';
import { loadPython, runPython, type RunResult } from '../lib/pyodide';
import type { RunStatus } from './OutputPanel';

let pythonReady = false;

/** 「実行」ボタン用の状態管理 */
export function useRunner() {
  const [status, setStatus] = useState<RunStatus>('idle');
  const [result, setResult] = useState<RunResult | null>(null);
  const busy = useRef(false);

  const run = useCallback(async (code: string, inputs: string[] = []): Promise<RunResult | null> => {
    if (busy.current) return null;
    busy.current = true;
    try {
      if (!pythonReady) {
        setStatus('loading');
        await loadPython();
        pythonReady = true;
      }
      setStatus('running');
      // 「実行中…」を先に描いてから動かす（終わらないコードだと数秒止まるため）
      await new Promise((r) => setTimeout(r, 30));
      const r = await runPython(code, inputs);
      setResult(r);
      setStatus('done');
      return r;
    } catch (e) {
      console.error(e);
      setStatus('failed');
      return null;
    } finally {
      busy.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
  }, []);

  return { status, result, run, reset };
}
