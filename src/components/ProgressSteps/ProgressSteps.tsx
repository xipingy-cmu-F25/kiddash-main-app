import styles from './ProgressSteps.module.css';

/** Pass → Identity → Handoff. The steps are distinct; none is skipped silently. */
export function ProgressSteps({
  steps,
  current,
  label,
}: {
  steps: string[];
  current: number;
  label: string;
}) {
  return (
    <ol className={styles.steps} aria-label={label}>
      {steps.map((step, i) => (
        <li
          key={step}
          aria-current={i === current ? 'step' : undefined}
          data-done={i < current || undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
