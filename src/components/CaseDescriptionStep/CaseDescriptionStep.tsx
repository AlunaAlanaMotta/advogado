import styles from "./CaseDescriptionStep.module.css";

type CaseDescriptionStepProps = {
  error?: string;
  minLength?: number;
  value: string;
  onChange: (value: string) => void;
};

export function CaseDescriptionStep({
  error,
  minLength = 120,
  value,
  onChange,
}: CaseDescriptionStepProps) {
  const currentLength = value.trim().length;
  const isInvalid = Boolean(error);

  return (
    <section className={styles.step} aria-labelledby="case-description-title">
      <div className={styles.header}>
        <p className={styles.kicker}>Etapa 02</p>
        <h2 className={styles.title} id="case-description-title">
          Descreva o caso com os detalhes mais importantes.
        </h2>
        <p className={styles.description}>
          Informe o que aconteceu, datas aproximadas, valores envolvidos,
          documentos disponíveis e se existe alguma urgência.
        </p>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="case-description">
          Relato do caso
        </label>
        <textarea
          aria-describedby={`case-description-help case-description-count${
            error ? " case-description-error" : ""
          }`}
          aria-invalid={isInvalid || undefined}
          className={styles.textarea}
          id="case-description"
          onChange={(event) => onChange(event.target.value)}
          placeholder="Ex.: Fui desligado sem receber as verbas rescisórias. A empresa informou que pagaria em dez dias, mas o prazo passou..."
          rows={9}
          value={value}
        />
        {error ? (
          <p className={styles.error} id="case-description-error">
            {error}
          </p>
        ) : null}
        <div className={styles.meta}>
          <p className={styles.help} id="case-description-help">
            Evite dados excessivamente sensíveis neste primeiro contato.
          </p>
          <p
            className={styles.count}
            data-warning={isInvalid || undefined}
            id="case-description-count"
          >
            {currentLength}/{minLength} caracteres mínimos
          </p>
        </div>
      </div>
    </section>
  );
}
