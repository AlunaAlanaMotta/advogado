import styles from "./ProgressLine.module.css";

type ProgressLineProps = {
  currentStep: number;
  steps: string[];
};

export function ProgressLine({ currentStep, steps }: ProgressLineProps) {
  const progress =
    steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 100;

  return (
    <nav className={styles.progress} aria-label="Progresso do atendimento">
      <div className={styles.track} aria-hidden="true">
        <span className={styles.fill} style={{ width: `${progress}%` }} />
      </div>

      <ol className={styles.steps}>
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isComplete = index < currentStep;

          return (
            <li
              className={styles.step}
              data-active={isActive || undefined}
              data-complete={isComplete || undefined}
              key={step}
            >
              <span className={styles.marker}>{index + 1}</span>
              <span className={styles.label}>{step}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
