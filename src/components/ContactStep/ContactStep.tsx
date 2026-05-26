import styles from "./ContactStep.module.css";

export type ContactPreference = "whatsapp" | "email" | "telefone";

export type ContactData = {
  email: string;
  name: string;
  phone: string;
  preference: ContactPreference;
};

type ContactStepProps = {
  errors?: Partial<Record<keyof ContactData, string>>;
  value: ContactData;
  onChange: (value: ContactData) => void;
};

const contactPreferences: Array<{
  id: ContactPreference;
  label: string;
}> = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "email", label: "E-mail" },
  { id: "telefone", label: "Telefone" },
];

export function ContactStep({ errors = {}, value, onChange }: ContactStepProps) {
  function updateField<Field extends keyof ContactData>(
    field: Field,
    fieldValue: ContactData[Field],
  ) {
    onChange({ ...value, [field]: fieldValue });
  }

  return (
    <section className={styles.step} aria-labelledby="contact-title">
      <div className={styles.header}>
        <p className={styles.kicker}>Etapa 03</p>
        <h2 className={styles.title} id="contact-title">
          Para onde o advogado deve retornar?
        </h2>
        <p className={styles.description}>
          Preencha seus dados para que o escritório confirme o recebimento e
          responda com a orientação inicial.
        </p>
      </div>

      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-name">
            Nome completo
          </label>
          <input
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            aria-invalid={Boolean(errors.name) || undefined}
            className={styles.input}
            id="contact-name"
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Ex.: Maria Oliveira"
            type="text"
            value={value.name}
          />
          {errors.name ? (
            <p className={styles.error} id="contact-name-error">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-email">
            E-mail
          </label>
          <input
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            aria-invalid={Boolean(errors.email) || undefined}
            className={styles.input}
            id="contact-email"
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="voce@email.com"
            type="email"
            value={value.email}
          />
          {errors.email ? (
            <p className={styles.error} id="contact-email-error">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-phone">
            Telefone ou WhatsApp
          </label>
          <input
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            aria-invalid={Boolean(errors.phone) || undefined}
            className={styles.input}
            id="contact-phone"
            inputMode="tel"
            onChange={(event) => updateField("phone", event.target.value)}
            placeholder="(11) 99999-9999"
            type="tel"
            value={value.phone}
          />
          {errors.phone ? (
            <p className={styles.error} id="contact-phone-error">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <fieldset className={styles.preference}>
          <legend className={styles.label}>Preferência de contato</legend>
          <div
            className={styles.preferenceOptions}
            role="radiogroup"
            aria-label="Preferência de contato"
          >
            {contactPreferences.map((preference) => {
              const isSelected = value.preference === preference.id;

              return (
                <button
                  aria-checked={isSelected}
                  className={styles.preferenceButton}
                  data-selected={isSelected || undefined}
                  key={preference.id}
                  onClick={() => updateField("preference", preference.id)}
                  role="radio"
                  type="button"
                >
                  {preference.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
