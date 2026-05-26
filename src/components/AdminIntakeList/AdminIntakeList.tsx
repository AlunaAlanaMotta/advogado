import styles from "./AdminIntakeList.module.css";

type LegalIntake = {
  case_description: string;
  contact_email: string;
  contact_name: string;
  contact_phone: string;
  contact_preference: string;
  created_at: string;
  email_sent_at: string | null;
  id: string;
  law_area: string;
  status: string;
};

type AdminIntakeListProps = {
  intakes: LegalIntake[];
};

const lawAreaLabels: Record<string, string> = {
  civel: "Cível",
  consumidor: "Consumidor",
  criminal: "Criminal",
  empresarial: "Empresarial",
  familia: "Família",
  imobiliario: "Imobiliário",
  outro: "Outro",
  previdenciario: "Previdenciário",
  trabalhista: "Trabalhista",
};

const statusLabels: Record<string, string> = {
  arquivado: "Arquivado",
  em_analise: "Em análise",
  novo: "Novo",
  respondido: "Respondido",
};

const statusOptions = [
  { label: "Novo", value: "novo" },
  { label: "Em análise", value: "em_analise" },
  { label: "Respondido", value: "respondido" },
  { label: "Arquivado", value: "arquivado" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminIntakeList({ intakes }: AdminIntakeListProps) {
  if (intakes.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Nenhuma solicitação recebida ainda.</h2>
        <p>Quando alguém preencher o formulário, o caso aparecerá aqui.</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {intakes.map((intake) => (
        <article className={styles.card} key={intake.id}>
          <header className={styles.cardHeader}>
            <div>
              <p className={styles.kicker}>
                {lawAreaLabels[intake.law_area] ?? intake.law_area}
              </p>
              <h2>{intake.contact_name}</h2>
            </div>
            <span className={styles.status}>
              {statusLabels[intake.status] ?? intake.status}
            </span>
          </header>

          <dl className={styles.meta}>
            <div>
              <dt>E-mail</dt>
              <dd>{intake.contact_email}</dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{intake.contact_phone}</dd>
            </div>
            <div>
              <dt>Preferência</dt>
              <dd>{intake.contact_preference}</dd>
            </div>
            <div>
              <dt>Recebido em</dt>
              <dd>{formatDate(intake.created_at)}</dd>
            </div>
          </dl>

          <p className={styles.description}>{intake.case_description}</p>

          <footer className={styles.footer}>
            <div className={styles.footerMeta}>
              <span>ID: {intake.id}</span>
              <span>
                {intake.email_sent_at
                  ? `E-mail enviado em ${formatDate(intake.email_sent_at)}`
                  : "E-mail ainda não confirmado"}
              </span>
            </div>

            <form
              action={`/admin/intakes/${intake.id}/status`}
              className={styles.statusForm}
              method="post"
            >
              <label htmlFor={`status-${intake.id}`}>Alterar status</label>
              <select
                className={styles.statusSelect}
                defaultValue={intake.status}
                id={`status-${intake.id}`}
                name="status"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button className={styles.statusButton} type="submit">
                Salvar
              </button>
            </form>
          </footer>
        </article>
      ))}
    </div>
  );
}
