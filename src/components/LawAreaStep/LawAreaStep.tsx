import styles from "./LawAreaStep.module.css";

export const lawAreas = [
  {
    id: "trabalhista",
    title: "Trabalhista",
    description: "Verbas rescisórias, vínculo, assédio ou acordos.",
  },
  {
    id: "familia",
    title: "Família",
    description: "Divórcio, guarda, alimentos e partilha de bens.",
  },
  {
    id: "civel",
    title: "Cível",
    description: "Contratos, cobranças, danos e responsabilidades.",
  },
  {
    id: "consumidor",
    title: "Consumidor",
    description: "Compras, serviços, cobranças indevidas e garantias.",
  },
  {
    id: "criminal",
    title: "Criminal",
    description: "Defesa, acompanhamento e medidas urgentes.",
  },
  {
    id: "previdenciario",
    title: "Previdenciário",
    description: "Aposentadoria, benefícios, INSS e revisões.",
  },
  {
    id: "empresarial",
    title: "Empresarial",
    description: "Sociedades, contratos, risco e consultoria jurídica.",
  },
  {
    id: "imobiliario",
    title: "Imobiliário",
    description: "Locação, compra, venda, posse e regularização.",
  },
  {
    id: "outro",
    title: "Outro",
    description: "Não sei classificar ou envolve mais de uma área.",
  },
] as const;

export type LawAreaId = (typeof lawAreas)[number]["id"];

type LawAreaStepProps = {
  error?: string;
  value: LawAreaId | null;
  onChange: (value: LawAreaId) => void;
};

export function LawAreaStep({ error, value, onChange }: LawAreaStepProps) {
  return (
    <section className={styles.step} aria-labelledby="law-area-title">
      <div className={styles.header}>
        <p className={styles.kicker}>Etapa 01</p>
        <h2 className={styles.title} id="law-area-title">
          Qual área do direito melhor descreve o seu caso?
        </h2>
        <p className={styles.description}>
          Escolha a opção mais próxima. Se houver dúvida, selecione
          <span> Outro</span> e detalhe na próxima etapa.
        </p>
      </div>

      <div
        className={styles.grid}
        role="radiogroup"
        aria-labelledby="law-area-title"
        aria-describedby={error ? "law-area-error" : undefined}
      >
        {lawAreas.map((area) => {
          const isSelected = value === area.id;

          return (
            <button
              aria-checked={isSelected}
              className={styles.card}
              data-selected={isSelected || undefined}
              key={area.id}
              onClick={() => onChange(area.id)}
              role="radio"
              type="button"
            >
              <span className={styles.cardTitle}>{area.title}</span>
              <span className={styles.cardDescription}>{area.description}</span>
            </button>
          );
        })}
      </div>

      {error ? (
        <p className={styles.error} id="law-area-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
