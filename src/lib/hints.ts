import { hintRules, type HintRule } from '../data/hints';

/** 文字列リテラルの中身を消す（"（笑）" のような正しい使い方で誤ヒントを出さないため） */
export function stripStrings(code: string): string {
  return code.replace(/"[^"\n]*"|'[^'\n]*'/g, '""');
}

/** 編集距離（printのスペルミス判定用） */
function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return dp[a.length][b.length];
}

/** NameError の名前が print のつづりまちがいっぽいか */
export function looksLikePrintTypo(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower === 'print') return false; // 大文字まじりは別ルール
  if (/^[a-z]+$/.test(lower) && distance(lower, 'print') <= 2 && lower.length >= 3) return true;
  // 並び替え（pirnt, prnit など）
  return lower.length === 5 && [...lower].sort().join('') === 'inprt';
}

const MAX_HINTS = 2;

/** コードとエラーメッセージから、表示するヒントを選ぶ */
export function findHints(code: string, error: string | null): HintRule[] {
  if (!error) return [];
  const bare = stripStrings(code);
  const nameMatch = error.match(/NameError: name '(.+?)' is not defined/);
  const isPrintTypo = nameMatch ? looksLikePrintTypo(nameMatch[1]) : false;

  const result: HintRule[] = [];
  for (const rule of hintRules) {
    let hit = false;
    if (rule.id === 'print-typo') hit = isPrintTypo;
    else if (rule.id === 'name-error' && isPrintTypo) hit = false;
    else {
      if (rule.codePattern && rule.codePattern.test(bare)) hit = true;
      if (rule.errorPattern && rule.errorPattern.test(error)) hit = true;
    }
    // 他に具体的なヒントがあるなら、汎用ヒントは出さない
    if (hit && (rule.id === 'syntax-generic' || rule.id === 'name-error') && result.length > 0) hit = false;
    if (hit) result.push(rule);
    if (result.length >= MAX_HINTS) break;
  }
  return result;
}
