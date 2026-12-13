// node_modules/pyodide の実行に必要なファイルを public/pyodide にコピーする。
// （CDNに頼らずアプリ自身がPyodideを配信するため。public/pyodide は .gitignore 済み）
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'pyodide');
const dest = join(root, 'public', 'pyodide');
const files = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

if (!existsSync(src)) {
  console.error('node_modules/pyodide がありません。先に npm install を実行してください。');
  process.exit(1);
}
mkdirSync(dest, { recursive: true });
for (const f of files) cpSync(join(src, f), join(dest, f));
console.log(`Pyodide を public/pyodide にコピーしました（${files.length}ファイル）`);
