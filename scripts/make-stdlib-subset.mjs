// アーティファクト版用：Pyodideの標準ライブラリ(zip)から、このアプリが使うモジュールだけを
// テキスト(JSON: { "相対パス": "ソース" })として書き出す。
// claude.ai のアーティファクトは .zip を置けず、外部CDNへの fetch も禁止されているため。
// 使い方: node scripts/make-stdlib-subset.mjs <出力先.json>
import { loadPyodide } from 'pyodide';
import { writeFileSync } from 'node:fs';

const out = process.argv[2];
if (!out) throw new Error('出力先を指定してください');

const py = await loadPyodide();
// 学習者がよく使いそうなモジュールと、エラー表示で使われるモジュールを実際に動かして読み込ませる
const result = py.runPython(`
import sys, io, traceback, json, zipfile
samples = [
    'print("こんにちは")', 'print(3 + 5)', 'print("3" + "5")', 'print(7 / 2, 7 // 2, 7 % 2)',
    'print("abc)', 'pirnt("a")', 'print(こんにちは)', 'print("a" + 1)', 'print(1 / 0)',
    ' print(1)', 'print((1)', 'print(1))', 'print（1）', 'print(1)\\u3000', 'x = [1]\\nx[5]',
    'import math, random, string, datetime, time, collections, itertools, functools, re',
    'print(f"{1:>3}")', 'int("a")', 'def f(:\\n  pass', 'for i in range(3):\\nprint(i)',
]
for code in samples:
    buf = io.StringIO(); old = sys.stdout; sys.stdout = buf
    try:
        exec(compile(code, "<あなたのコード>", "exec"), {"__name__": "__main__"})
    except SyntaxError as e:
        "".join(traceback.format_exception_only(type(e), e))
    except BaseException as e:
        traceback.extract_tb(e.__traceback__)
        "".join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdout = old

zip_path = next(p for p in sys.path if p.endswith(".zip"))
z = zipfile.ZipFile(zip_path)
names = set(z.namelist())
files = {}
for m in list(sys.modules.values()):
    f = getattr(m, "__file__", None) or ""
    if f.startswith(zip_path + "/"):
        rel = f[len(zip_path) + 1:]
        files[rel] = z.read(rel).decode("utf-8")
# パッケージの __init__.py を補う
for rel in list(files):
    parts = rel.split("/")[:-1]
    for i in range(1, len(parts) + 1):
        init = "/".join(parts[:i]) + "/__init__.py"
        if init in names and init not in files:
            files[init] = z.read(init).decode("utf-8")
# Pyodide本体（_pyodide / pyodide パッケージ）は丸ごと入れる
for n in names:
    if (n.startswith("_pyodide/") or n.startswith("pyodide/")) and n.endswith(".py"):
        files[n] = z.read(n).decode("utf-8")
json.dumps(dict(sorted(files.items())), ensure_ascii=False)
`);
writeFileSync(out, result);
const count = Object.keys(JSON.parse(result)).length;
console.log(`標準ライブラリの一部（${count}ファイル, ${(result.length / 1024).toFixed(0)}KB）を ${out} に書き出しました`);
