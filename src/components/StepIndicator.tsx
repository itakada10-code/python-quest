export const STEP_LABELS = ['説明', '例を見る', '穴埋め', '自分で書く'] as const;

export function StepIndicator({ step, done }: { step: number; done: boolean[] }) {
  return (
    <ol className="steps">
      {STEP_LABELS.map((label, i) => (
        <li key={label} className={`${i === step ? 'current' : ''} ${done[i] ? 'done' : ''}`}>
          <span className="steps-dot">{done[i] ? '✓' : i + 1}</span>
          <span className="steps-label">{label}</span>
        </li>
      ))}
    </ol>
  );
}
