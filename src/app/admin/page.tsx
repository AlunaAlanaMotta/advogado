import { AdminIntakeList } from "@/components/AdminIntakeList";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    statusFilter?: string;
  }>;
};

const statusMessages: Record<string, string> = {
  error: "Não foi possível atualizar o status. Tente novamente.",
  invalid: "Status inválido. Nenhuma alteração foi aplicada.",
  updated: "Status atualizado com sucesso.",
};

const statusFilterOptions = [
  { label: "Todos", value: "todos" },
  { label: "Novo", value: "novo" },
  { label: "Em análise", value: "em_analise" },
  { label: "Respondido", value: "respondido" },
  { label: "Arquivado", value: "arquivado" },
];

const metricLabels: Record<string, string> = {
  arquivado: "Arquivados",
  em_analise: "Em análise",
  novo: "Novos",
  respondido: "Respondidos",
};

const metricStatuses = [
  "novo",
  "em_analise",
  "respondido",
  "arquivado",
] as const;

function normalizeFilter(value?: string) {
  return statusFilterOptions.some((option) => option.value === value)
    ? value
    : "todos";
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { q, status, statusFilter } = await searchParams;
  const activeStatus = normalizeFilter(statusFilter);
  const search = q?.trim() ?? "";
  const supabase = createSupabaseServerClient();

  let intakesQuery = supabase
    .from("legal_intakes")
    .select(
      "id, law_area, case_description, contact_name, contact_email, contact_phone, contact_preference, status, email_sent_at, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (activeStatus !== "todos") {
    intakesQuery = intakesQuery.eq("status", activeStatus);
  }

  if (search) {
    const escapedSearch = search.replaceAll("%", "\\%").replaceAll(",", "\\,");

    intakesQuery = intakesQuery.or(
      [
        `contact_name.ilike.%${escapedSearch}%`,
        `contact_email.ilike.%${escapedSearch}%`,
        `contact_phone.ilike.%${escapedSearch}%`,
        `case_description.ilike.%${escapedSearch}%`,
        `law_area.ilike.%${escapedSearch}%`,
      ].join(","),
    );
  }

  const [
    { data: intakes, error },
    { count: newCount },
    { count: reviewingCount },
    { count: answeredCount },
    { count: archivedCount },
  ] = await Promise.all([
    intakesQuery,
    supabase
      .from("legal_intakes")
      .select("id", { count: "exact", head: true })
      .eq("status", "novo"),
    supabase
      .from("legal_intakes")
      .select("id", { count: "exact", head: true })
      .eq("status", "em_analise"),
    supabase
      .from("legal_intakes")
      .select("id", { count: "exact", head: true })
      .eq("status", "respondido"),
    supabase
      .from("legal_intakes")
      .select("id", { count: "exact", head: true })
      .eq("status", "arquivado"),
  ]);

  const metrics = {
    arquivado: archivedCount ?? 0,
    em_analise: reviewingCount ?? 0,
    novo: newCount ?? 0,
    respondido: answeredCount ?? 0,
  };

  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <p className={styles.kicker}>Painel do advogado</p>
        <h1>Solicitações recebidas</h1>
        <p>
          Acompanhe os casos enviados pelo formulário, com contato, área do
          direito, status e confirmação de e-mail.
        </p>
      </section>

      <section className={styles.metrics} aria-label="Resumo das solicitações">
        {metricStatuses.map((item) => (
          <div className={styles.metric} key={item}>
            <span>{metricLabels[item]}</span>
            <strong>{metrics[item]}</strong>
          </div>
        ))}
      </section>

      <form className={styles.filters}>
        <label>
          Buscar
          <input
            defaultValue={search}
            name="q"
            placeholder="Nome, e-mail, telefone, área ou descrição"
            type="search"
          />
        </label>

        <label>
          Status
          <select defaultValue={activeStatus} name="statusFilter">
            {statusFilterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.filterActions}>
          <button type="submit">Filtrar</button>
          <a href="/admin">Limpar</a>
        </div>
      </form>

      {status && statusMessages[status] ? (
        <p className={styles.notice} data-kind={status}>
          {statusMessages[status]}
        </p>
      ) : null}

      {error ? (
        <div className={styles.error}>
          <h2>Não foi possível carregar as solicitações.</h2>
          <p>{error.message}</p>
        </div>
      ) : (
        <AdminIntakeList intakes={intakes ?? []} />
      )}
    </main>
  );
}
