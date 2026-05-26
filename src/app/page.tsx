import { LegalIntakeForm } from "@/components/LegalIntakeForm";
import styles from "./home.module.css";

const trustItems = [
  "Triagem sigilosa",
  "Retorno por e-mail",
  "Encaminhamento direto ao advogado",
];

const processSteps = [
  {
    title: "Classifique",
    text: "Indique a área mais próxima para direcionar a análise inicial.",
  },
  {
    title: "Descreva",
    text: "Conte os fatos essenciais, datas, valores e documentos existentes.",
  },
  {
    title: "Aguarde o retorno",
    text: "O escritório recebe a solicitação e responde pelo canal informado.",
  },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.intro}>
          <p className={styles.kicker}>Atendimento jurídico</p>
          <h1>Conte seu caso com clareza e segurança.</h1>
          <p className={styles.lead}>
            Uma triagem objetiva para organizar os fatos principais, identificar
            a área do direito e encaminhar sua solicitação ao advogado
            responsável.
          </p>

          <div className={styles.assurance}>
            <span />
            <p>
              Seus dados são usados apenas para análise inicial e retorno do
              escritório.
            </p>
          </div>

          <ul className={styles.trustList}>
            {trustItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <aside className={styles.formColumn} aria-label="Formulário de triagem">
          <LegalIntakeForm />
        </aside>
      </section>

      <section className={styles.process} aria-label="Como funciona">
        {processSteps.map((step, index) => (
          <article className={styles.processCard} key={step.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
