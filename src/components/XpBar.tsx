import { levelOf, xpBar } from '../lib/progress';

export function XpBar({ xp }: { xp: number }) {
  const bar = xpBar(xp);
  return (
    <div className="xpbar">
      <div className="xpbar-head">
        <span className="xpbar-level">Lv {levelOf(xp)}</span>
        <span className="xpbar-num">
          EXP {bar.current} / {bar.max}（合計 {xp}）
        </span>
      </div>
      <div className="xpbar-track" role="progressbar" aria-valuemin={0} aria-valuemax={bar.max} aria-valuenow={bar.current}>
        <div className="xpbar-fill" style={{ width: `${bar.ratio * 100}%` }} />
      </div>
    </div>
  );
}
