import type { ReactNode } from 'react';
import { growthInfo, type GrowthStage, type Mood } from '../data/character';

interface Props {
  growth: GrowthStage;
  mood?: Mood;
  size?: number;
  message?: string;
}

/** 育成キャラ「ピヨ」。手描き風のSVGで、成長段階 × 表情を描き分ける（オリジナルデザイン） */
export function Character({ growth, mood = 'normal', size = 140, message }: Props) {
  return (
    <div className="character">
      {message && <div className="speech">{message}</div>}
      <div className={`character-body mood-${mood}`} style={{ width: size, height: size }}>
        <CharacterSvg growth={growth} mood={mood} size={size} />
      </div>
    </div>
  );
}

const INK = '#4a3b32';
const BLUSH = '#ffb3b3';
const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export function CharacterSvg({ growth, mood = 'normal', size = 140 }: { growth: GrowthStage; mood?: Mood; size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${growthInfo[growth].label}（${moodLabel[mood]}）`}>
      <ellipse cx="60" cy="110" rx="30" ry="5" fill="rgba(74,59,50,0.12)" />
      {growth === 'egg' && <Egg mood={mood} />}
      {growth === 'chick' && <Chick mood={mood} />}
      {growth === 'adult' && <Adult mood={mood} />}
    </svg>
  );
}

const moodLabel: Record<Mood, string> = { normal: 'ふつう', happy: 'うれしい', sad: 'しょんぼり', surprised: 'びっくり' };

/** 顔：目・ほっぺ・口（くちばし）。cx,cy は顔の中心 */
function Face({ cx, cy, mood, beak, gap = 13 }: { cx: number; cy: number; mood: Mood; beak: boolean; gap?: number }) {
  const lx = cx - gap;
  const rx = cx + gap;
  let eyes: ReactNode;
  if (mood === 'happy') {
    eyes = (
      <>
        <path d={`M${lx - 4} ${cy + 1} Q${lx} ${cy - 5} ${lx + 4} ${cy + 1}`} {...line} />
        <path d={`M${rx - 4} ${cy + 1} Q${rx} ${cy - 5} ${rx + 4} ${cy + 1}`} {...line} />
      </>
    );
  } else if (mood === 'surprised') {
    eyes = (
      <>
        <circle cx={lx} cy={cy - 1} r="4.6" fill={INK} />
        <circle cx={rx} cy={cy - 1} r="4.6" fill={INK} />
        <circle cx={lx + 1.5} cy={cy - 2.8} r="1.6" fill="#fff" />
        <circle cx={rx + 1.5} cy={cy - 2.8} r="1.6" fill="#fff" />
      </>
    );
  } else {
    eyes = (
      <>
        <ellipse cx={lx} cy={cy} rx="3" ry="3.8" fill={INK} />
        <ellipse cx={rx} cy={cy} rx="3" ry="3.8" fill={INK} />
        <circle cx={lx + 1} cy={cy - 1.4} r="1.1" fill="#fff" />
        <circle cx={rx + 1} cy={cy - 1.4} r="1.1" fill="#fff" />
      </>
    );
  }

  const mouthY = cy + 8;
  let mouth: ReactNode;
  if (beak) {
    // くちばし：うれしい・びっくりのときは開く
    const open = mood === 'happy' || mood === 'surprised';
    mouth = open ? (
      <>
        <path d={`M${cx - 5} ${mouthY - 1} L${cx} ${mouthY - 4} L${cx + 5} ${mouthY - 1} Z`} fill="#ffb347" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={`M${cx - 4} ${mouthY + 1} L${cx} ${mouthY + 5} L${cx + 4} ${mouthY + 1} Z`} fill="#ff9a3c" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </>
    ) : (
      <path d={`M${cx - 5} ${mouthY - 1} L${cx} ${mouthY - 4} L${cx + 5} ${mouthY - 1} L${cx} ${mouthY + 3} Z`} fill="#ffb347" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    );
  } else if (mood === 'happy') {
    mouth = <path d={`M${cx - 5} ${mouthY - 2} Q${cx} ${mouthY + 5} ${cx + 5} ${mouthY - 2} Z`} fill="#ff8a8a" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />;
  } else if (mood === 'surprised') {
    mouth = <ellipse cx={cx} cy={mouthY} rx="3" ry="3.6" fill="#ff8a8a" stroke={INK} strokeWidth="2.4" />;
  } else if (mood === 'sad') {
    mouth = <path d={`M${cx - 4} ${mouthY + 1} Q${cx} ${mouthY - 3} ${cx + 4} ${mouthY + 1}`} {...line} strokeWidth="2.4" />;
  } else {
    mouth = <path d={`M${cx - 3.5} ${mouthY - 1} Q${cx} ${mouthY + 2.5} ${cx + 3.5} ${mouthY - 1}`} {...line} strokeWidth="2.4" />;
  }

  return (
    <g>
      <ellipse cx={lx - 6} cy={cy + 7} rx="5.5" ry="3.2" fill={BLUSH} opacity={mood === 'sad' ? 0.5 : 0.9} />
      <ellipse cx={rx + 6} cy={cy + 7} rx="5.5" ry="3.2" fill={BLUSH} opacity={mood === 'sad' ? 0.5 : 0.9} />
      {mood === 'sad' && (
        <>
          {/* 下がりまゆ */}
          <path d={`M${lx - 5} ${cy - 6} Q${lx} ${cy - 7} ${lx + 3} ${cy - 10}`} {...line} strokeWidth="2.2" />
          <path d={`M${rx + 5} ${cy - 6} Q${rx} ${cy - 7} ${rx - 3} ${cy - 10}`} {...line} strokeWidth="2.2" />
        </>
      )}
      {eyes}
      {mood === 'sad' && (
        <>
          {/* なみだ */}
          <path className="tear" d={`M${lx} ${cy + 5} q-3 5 0 7 q3 -2 0 -7 Z`} fill="#8fd0ff" stroke="#4a9fd8" strokeWidth="1.2" />
          <path className="tear tear-2" d={`M${rx} ${cy + 5} q-3 5 0 7 q3 -2 0 -7 Z`} fill="#8fd0ff" stroke="#4a9fd8" strokeWidth="1.2" />
        </>
      )}
      {mouth}
    </g>
  );
}

/** 気持ちを表す小さな記号（キャラの頭のまわり） */
function MoodMark({ mood, x, y }: { mood: Mood; x: number; y: number }) {
  if (mood === 'happy')
    return (
      <g fill="#ffd34d" stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
        <path d={`M${x} ${y - 6} L${x + 2} ${y - 1} L${x + 7} ${y} L${x + 2} ${y + 1.5} L${x} ${y + 7} L${x - 2} ${y + 1.5} L${x - 7} ${y} L${x - 2} ${y - 1} Z`} />
      </g>
    );
  if (mood === 'surprised')
    return (
      <g {...line} strokeWidth="2.4">
        <path d={`M${x} ${y - 8} L${x} ${y + 1}`} />
        <circle cx={x} cy={y + 6} r="1.4" fill={INK} />
      </g>
    );
  if (mood === 'sad')
    return <path d={`M${x - 6} ${y} q3 -4 6 0 q3 4 6 0`} {...line} strokeWidth="2" opacity="0.6" />;
  return null;
}

function Egg({ mood }: { mood: Mood }) {
  return (
    <g>
      {/* 少しゆがんだ手描き風のたまご */}
      <path
        d="M60 16 C82 15 95 48 94 70 C93 94 78 106 60 106 C41 106 26 95 26 71 C26 47 39 17 60 16 Z"
        fill="#fffaf0"
        {...{ stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }}
      />
      {/* もよう */}
      <circle cx="44" cy="40" r="3" fill="#f6d9a8" />
      <circle cx="78" cy="50" r="4" fill="#f6d9a8" />
      <circle cx="72" cy="92" r="3" fill="#f6d9a8" />
      {/* ひび（びっくりのとき＝もうすぐ生まれそう） */}
      {mood === 'surprised' && <path d="M38 34 L45 40 L41 45 L49 50" {...line} strokeWidth="2.2" />}
      <Face cx={60} cy={66} mood={mood} beak={false} gap={12} />
      <MoodMark mood={mood} x={96} y={22} />
    </g>
  );
}

function Chick({ mood }: { mood: Mood }) {
  return (
    <g>
      {/* あたまの毛 */}
      <path d="M57 26 Q54 16 58 12" {...line} />
      <path d="M61 26 Q62 15 67 13" {...line} />
      {/* もちもちの体 */}
      <path
        d="M60 25 C83 25 96 43 96 64 C96 86 81 98 60 98 C39 98 24 86 24 64 C24 43 37 25 60 25 Z"
        fill="#fffdf6"
        stroke={INK}
        strokeWidth="3"
      />
      {/* 小さなはね */}
      <path d="M25 66 Q15 64 18 74 Q22 78 28 74" fill="#fffdf6" {...{ stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }} />
      <path d="M95 66 Q105 64 102 74 Q98 78 92 74" fill="#fffdf6" {...{ stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }} />
      <Face cx={60} cy={56} mood={mood} beak gap={13} />
      {/* 下半分は、たまごのから */}
      <path
        d="M22 78 L32 70 L41 79 L51 70 L60 79 L69 70 L79 79 L88 70 L98 78 C98 98 84 108 60 108 C36 108 22 98 22 78 Z"
        fill="#fffaf0"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="94" r="3" fill="#f6d9a8" />
      <circle cx="78" cy="98" r="3.4" fill="#f6d9a8" />
      <MoodMark mood={mood} x={98} y={26} />
    </g>
  );
}

function Adult({ mood }: { mood: Mood }) {
  return (
    <g>
      {/* 勇者のマント（体のうしろ） */}
      <path d="M36 50 Q16 80 14 106 Q36 100 60 106 Q84 100 106 106 Q104 80 84 50 Z" fill="#e8574f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* あたまの毛（3本） */}
      <path d="M55 20 Q50 9 55 5" {...line} />
      <path d="M60 19 Q60 8 64 4" {...line} />
      <path d="M65 20 Q70 11 75 10" {...line} />
      {/* ふわふわの体 */}
      <path
        d="M60 18 C86 18 100 38 100 62 C100 88 84 102 60 102 C36 102 20 88 20 62 C20 38 34 18 60 18 Z"
        fill="#fff3c4"
        stroke={INK}
        strokeWidth="3"
      />
      {/* おなか */}
 <path d="M46 86 Q60 94 74 86" stroke="#e8c96a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* はね（うれしいときはバンザイ） */}
      {mood === 'happy' ? (
        <>
          <path d="M22 56 Q8 40 14 32 Q22 34 28 50" fill="#fff3c4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M98 56 Q112 40 106 32 Q98 34 92 50" fill="#fff3c4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M21 62 Q8 64 12 76 Q18 80 26 74" fill="#fff3c4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M99 62 Q112 64 108 76 Q102 80 94 74" fill="#fff3c4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      )}
      {/* マントのひもと、とめ具 */}
      <path d="M36 66 Q60 78 84 66" stroke="#e8574f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="72" r="4" fill="#ffd34d" stroke={INK} strokeWidth="2" />
      {/* あし */}
      <path d="M48 101 L46 108 M48 101 L50 108" stroke="#ff9a3c" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 101 L70 108 M72 101 L74 108" stroke="#ff9a3c" strokeWidth="3" strokeLinecap="round" />
      <Face cx={60} cy={48} mood={mood} beak gap={14} />
      <MoodMark mood={mood} x={100} y={18} />
    </g>
  );
}
