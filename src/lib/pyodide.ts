// ブラウザ内でPythonを動かす（Pyodide）。
// Pyodide本体は public/pyodide/ に置き（scripts/copy-pyodide.mjs がコピー）、初回実行時に読み込む。
// 環境変数 VITE_PYODIDE_INDEX_URL を指定してビルドすると、そのURL（CDNなど）から読み込む。
// アーティファクト版（npm run build:artifact）は .zip を置けないため、標準ライブラリを
// pyodide/stdlib.json（必要なモジュールのソースだけ）から読み込む。
import type { PyodideInterface } from 'pyodide';

export interface RunResult {
  stdout: string;
  /** Pythonのエラーメッセージ（なければ null） */
  error: string | null;
}

const USER_FILENAME = '<あなたのコード>';

const HARNESS = `
import sys, io, traceback

def __pq_run(code):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    err = None
    try:
        exec(compile(code, ${JSON.stringify(USER_FILENAME)}, "exec"), {"__name__": "__main__"})
    except SyntaxError as e:
        err = "".join(traceback.format_exception_only(type(e), e))
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == ${JSON.stringify(USER_FILENAME)}]
        where = f"line {frames[-1].lineno}\\n" if frames else ""
        err = where + "".join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdout = old
    return buf.getvalue(), err
`;

let loading: Promise<PyodideInterface> | null = null;

const USE_STDLIB_JSON = import.meta.env.VITE_PYODIDE_STDLIB_JSON === '1';
/** 読み込みが止まったときに「準備中」のまま固まらないようにする */
const LOAD_TIMEOUT_MS = 120_000;

/** 中身が空のzip（終端レコードだけ）。標準ライブラリは fsInit でファイルとして書き込む */
const EMPTY_ZIP = new Uint8Array([0x50, 0x4b, 0x05, 0x06, ...new Array(18).fill(0)]);

async function stdlibOptions(indexURL: string) {
  const res = await fetch(`${indexURL}stdlib.json`);
  if (!res.ok) throw new Error(`stdlib.json を読み込めませんでした（${res.status}）`);
  const files = (await res.json()) as Record<string, string>;
  // Pythonのバージョン（例: 3.14）は pyodide-lock.json から取る
  const lock = (await (await fetch(`${indexURL}pyodide-lock.json`)).json()) as { info: { python: string } };
  const [major, minor] = lock.info.python.split('.');
  return {
    // 書き込んだフォルダを import の検索先に加える
    env: { PYTHONPATH: `/lib/python${major}.${minor}` },
    stdLibURL: URL.createObjectURL(new Blob([EMPTY_ZIP])),
    fsInit: (FS: any, { sitePackages }: { sitePackages: string }) => {
      const lib = sitePackages.replace(/\/site-packages$/, ''); // 例: /lib/python3.13
      for (const [rel, source] of Object.entries(files)) {
        const path = `${lib}/${rel}`;
        FS.mkdirTree(path.slice(0, path.lastIndexOf('/')));
        FS.writeFile(path, source);
      }
    },
  };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Pythonの読み込みが時間切れになりました')), ms);
    p.then((v) => (clearTimeout(t), resolve(v)), (e) => (clearTimeout(t), reject(e)));
  });
}

export function loadPython(): Promise<PyodideInterface> {
  if (!loading) {
    loading = withTimeout(
      (async () => {
        const indexURL = import.meta.env.VITE_PYODIDE_INDEX_URL || new URL('pyodide/', document.baseURI).href;
        const mod = (await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`)) as typeof import('pyodide');
        const extra = USE_STDLIB_JSON ? await stdlibOptions(indexURL) : {};
        const py = await mod.loadPyodide({ indexURL, ...extra });
        py.runPython(HARNESS);
        return py;
      })(),
      LOAD_TIMEOUT_MS,
    );
    loading.catch(() => {
      loading = null; // 失敗したら次回やり直せるように
    });
  }
  return loading;
}

export async function runPython(code: string): Promise<RunResult> {
  const py = await loadPython();
  const fn = py.globals.get('__pq_run');
  const res = fn(code);
  try {
    const [stdout, error] = res.toJs() as [string, string | null | undefined];
    return { stdout, error: error ?? null };
  } finally {
    res.destroy();
    fn.destroy();
  }
}
