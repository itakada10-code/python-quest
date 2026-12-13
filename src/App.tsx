import { useEffect, useRef, useState } from 'react';
import type { GrowthStage } from './data/character';
import { stages } from './data/stages';
import { localDateKey } from './lib/date';
import { growthOf, recordCorrect } from './lib/progress';
import { clearSave, loadSave, newSave, writeSave, type SaveData, type StepPart } from './lib/storage';
import { Clear } from './screens/Clear';
import { Home } from './screens/Home';
import { Stage } from './screens/Stage';

type Screen =
  | { name: 'home' }
  | { name: 'stage'; index: number; growthBefore: GrowthStage }
  | { name: 'clear'; index: number; gained: number; growthBefore: GrowthStage };

export default function App() {
  const [save, setSave] = useState<SaveData>(loadSave);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  // Stage から同期的に最新セーブを読むため（連続で正解したときの取りこぼし防止）
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
    writeSave(save);
  }, [save]);

  const startStage = (index: number) =>
    setScreen({ name: 'stage', index, growthBefore: growthOf(saveRef.current, stages) });

  const handleCorrect = (index: number, part: StepPart): number => {
    const { save: next, gained } = recordCorrect(saveRef.current, stages[index], part, localDateKey());
    saveRef.current = next;
    setSave(next);
    return gained;
  };

  const handleReset = () => {
    clearSave();
    setSave(newSave());
  };

  if (screen.name === 'stage') {
    const stage = stages[screen.index];
    return (
      <Stage
        key={stage.id}
        stage={stage}
        growth={growthOf(save, stages)}
        done={save.stages[stage.id] ?? {}}
        onCorrect={(part) => handleCorrect(screen.index, part)}
        onClear={(gained) => setScreen({ name: 'clear', index: screen.index, gained, growthBefore: screen.growthBefore })}
        onBack={() => setScreen({ name: 'home' })}
      />
    );
  }

  if (screen.name === 'clear') {
    const hasNext = screen.index + 1 < stages.length;
    return (
      <Clear
        stage={stages[screen.index]}
        gained={screen.gained}
        xp={save.xp}
        before={screen.growthBefore}
        after={growthOf(save, stages)}
        hasNext={hasNext}
        onHome={() => setScreen({ name: 'home' })}
        onNext={() => startStage(screen.index + 1)}
      />
    );
  }

  return <Home save={save} onStart={startStage} onReset={handleReset} />;
}
