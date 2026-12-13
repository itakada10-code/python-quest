import { useMemo } from 'react';
import { Character, CharacterSvg } from '../components/Character';
import { XpBar } from '../components/XpBar';
import { clearReactions, evolutionMessages, noXpMessage, type GrowthStage } from '../data/character';
import type { Stage } from '../data/types';

interface Props {
  stage: Stage;
  gained: number;
  xp: number;
  before: GrowthStage;
  after: GrowthStage;
  hasNext: boolean;
  onHome: () => void;
  onNext: () => void;
}

export function Clear({ stage, gained, xp, before, after, hasNext, onHome, onNext }: Props) {
  const evolved = before !== after && after !== 'egg';
  const reaction = useMemo(() => {
    if (evolved) return evolutionMessages[after as Exclude<GrowthStage, 'egg'>];
    const list = clearReactions[after];
    return list[Math.floor(Math.random() * list.length)];
  }, [after, evolved]);

  return (
    <div className="screen clear">
      <div className="clear-banner">{stage.isBoss ? '🏆 ボス撃破！' : '🎉 ステージクリア！'}</div>
      <div className="clear-stage">
        {stage.label} {stage.title}
      </div>

      <div className="card clear-card">
        {evolved && (
          <div className="evolve">
            <CharacterSvg growth={before} size={44} />
            <span className="evolve-arrow">→</span>
            <CharacterSvg growth={after} mood="happy" size={44} />
          </div>
        )}
        <Character growth={after} mood={evolved ? 'surprised' : 'happy'} message={reaction} size={170} />
        <div className="gained">{gained > 0 ? `+${gained} EXP` : noXpMessage}</div>
        <XpBar xp={xp} />
      </div>

      <div className="actions">
        {hasNext && (
          <button type="button" className="primary" onClick={onNext}>
            次のステージへ ▶
          </button>
        )}
        <button type="button" className="secondary" onClick={onHome}>
          ホームへ
        </button>
      </div>
    </div>
  );
}
