// アーティファクト版ビルドの仕上げ：
// .zip は公開できないので python_stdlib.zip を消し、必要なモジュールだけの stdlib.json を作る
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const out = process.argv[2] ?? 'dist-artifact';
const dir = join(out, 'pyodide');
rmSync(join(dir, 'python_stdlib.zip'), { force: true });
// アーティファクトでは Service Worker を使えない（登録もしない）ので、PWA用のファイルは外す
rmSync(join(out, 'sw.js'), { force: true });
rmSync(join(out, 'manifest.webmanifest'), { force: true });
execFileSync(process.execPath, ['scripts/make-stdlib-subset.mjs', join(dir, 'stdlib.json')], { stdio: 'inherit' });
