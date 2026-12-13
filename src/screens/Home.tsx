import { useMemo, useState } from 'react';
import { Character } from '../components/Character';
import { XpBar } from '../components/XpBar';
import { CHICK_XP, growthInfo } from '../data/character';
import { WORLD_TITLE, stages } from '../data/stages';
import { localDateKey } from '../lib/date';
import { currentStreak, growthOf, isCleared, isUnlocked } from '../lib/progress';
import type { SaveData } from '../lib/storage';

interface Props {
  save: SaveData;
  onStart: (index: number) => void;
  onReset: () => void;
}

export function Home({ save, onStart, onReset }: Props) {
  const growth = growthOf(save, stages);
  // confirm() が使えない環境（埋め込み表示など）もあるので、2回タップで確認する
  const [confirmReset, setConfirmReset] = useState(false);
  const streak = currentStreak(save, localDateKey());
  const studiedToday = save.streak.lastDate === localDateKey();
  const idle = useMemo(() => {
    const list = growthInfo[growth].idle;
    return list[Math.floor(Math.random() * list.length)];
  }, [growth]);

  const nextGoal =
    growth === 'egg'
      ? `あと ${CHICK_XP - save.xp} EXPでたまごがかえるよ`
      : growth === 'chick'
        ? 'ボスをたおすと成体に育つよ'
        : 'Lv1クリア！次の世界は準備中…';

  return (
    <div className="screen home">
      <header className="home-header">
        <h1>パイソン育成クエスト</h1>
        <div className={`streak ${studiedToday ? 'on' : ''}`} title="連続学習日数">
          🔥 {streak}日連続
        </div>
      </header>

      <section className="card home-character">
        <Character growth={growth} message={idle} />
        <div className="character-name">
          {save.characterName}（{growthInfo[growth].label}）
        </div>
        <XpBar xp={save.xp} />
        <div className="goal">{nextGoal}</div>
        {!studiedToday && <div className="goal sub">今日はまだ学習していないよ。1問といて連続記録をのばそう！</div>}
      </section>

      <section className="card">
        <h2>{WORLD_TITLE}</h2>
        <ul className="stage-list">
          {stages.map((s, i) => {
            const cleared = isCleared(save, s.id);
            const unlocked = isUnlocked(save, stages, i);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={`stage-item ${s.isBoss ? 'boss' : ''} ${cleared ? 'cleared' : ''}`}
                  disabled={!unlocked}
                  onClick={() => onStart(i)}
                >
                  <span className="stage-label">{s.label}</span>
                  <span className="stage-title">{s.title}</span>
                  <span className="stage-mark">{cleared ? '✅' : unlocked ? '▶' : '🔒'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="home-footer">
        {confirmReset ? (
          <div className="reset-confirm">
            経験値・クリア状況・連続日数をすべて消します。
            <button type="button" className="danger" onClick={() => { onReset(); setConfirmReset(false); }}>
              消す
            </button>
            <button type="button" className="link-button" onClick={() => setConfirmReset(false)}>
              やめる
            </button>
          </div>
        ) : (
          <button type="button" className="link-button" onClick={() => setConfirmReset(true)}>
            データをリセット
          </button>
        )}
      </footer>
    </div>
  );
}
