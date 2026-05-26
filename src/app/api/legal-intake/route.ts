import { createResendClient, getIntakeEmailConfig } from "@/lib/email/resend";
import {
  legalIntakeSchema,
  type LegalIntakeData,
} from "@/lib/legal-intake/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const lawAreaLabels: Record<LegalIntakeData["lawArea"], string> = {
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

const contactPreferenceLabels: Record<
  LegalIntakeData["contact"]["preference"],
  string
> = {
  email: "E-mail",
  telefone: "Telefone",
  whatsapp: "WhatsApp",
};

function formatIntakeEmail(data: LegalIntakeData) {
  return `
Nova solicitação jurídica recebida

Área: ${lawAreaLabels[data.lawArea]}

Nome: ${data.contact.name}
E-mail: ${data.contact.email}
Telefone/WhatsApp: ${data.contact.phone}
Preferência de contato: ${contactPreferenceLabels[data.contact.preference]}

Descrição do caso:
${data.caseDescription}
`;
}

function formatClientConfirmation(data: LegalIntakeData) {
  return `
Olá, ${data.contact.name}.

Recebemos sua solicitação sobre ${lawAreaLabels[data.lawArea]}.

O escritório irá analisar as informações enviadas e retornará pelo canal de preferência informado: ${contactPreferenceLabels[data.contact.preference]}.

Resumo enviado:
${data.caseDescription}

Esta é uma confirmação automática de recebimento.
`;
}

function getResendErrorMessage(error: unknown) {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }

  return JSON.stringify(error);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "Não foi possível ler os dados enviados." },
      { status: 400 },
    );
  }

  const result = legalIntakeSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        issues: result.error.issues,
        message: "Revise os campos destacados antes de enviar.",
      },
      { status: 422 },
    );
  }

  const data = result.data;

  try {
    const supabase = createSupabaseServerClient();

    const { data: intake, error } = await supabase
      .from("legal_intakes")
      .insert({
        case_description: data.caseDescription,
        contact_email: data.contact.email,
        contact_name: data.contact.name,
        contact_phone: data.contact.phone,
        contact_preference: data.contact.preference,
        law_area: data.lawArea,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Failed to save legal intake", error);

      return Response.json(
        { message: "Não foi possível salvar a solicitação." },
        { status: 500 },
      );
    }

    const resend = createResendClient();
    const emailConfig = getIntakeEmailConfig();

    const [lawyerEmail, clientEmail] = await Promise.all([
      resend.emails.send({
        from: emailConfig.from,
        subject: `Nova solicitação jurídica: ${lawAreaLabels[data.lawArea]}`,
        text: formatIntakeEmail(data),
        to: emailConfig.to,
      }),
      resend.emails.send({
        from: emailConfig.from,
        subject: "Recebemos sua solicitação jurídica",
        text: formatClientConfirmation(data),
        to: data.contact.email,
      }),
    ]);

    if (lawyerEmail.error || clientEmail.error) {
      const emailErrors = {
        client: getResendErrorMessage(clientEmail.error),
        lawyer: getResendErrorMessage(lawyerEmail.error),
      };

      console.error("Failed to send legal intake emails", emailErrors);

      return Response.json(
        {
          emailErrors:
            process.env.NODE_ENV === "production" ? undefined : emailErrors,
          id: intake.id,
          message:
            "Sua solicitação foi salva, mas não foi possível enviar a confirmação por e-mail.",
        },
        { status: 202 },
      );
    }

    await supabase
      .from("legal_intakes")
      .update({ email_sent_at: new Date().toISOString() })
      .eq("id", intake.id);

    return Response.json({
      id: intake.id,
      message: "Solicitação recebida com sucesso.",
      receivedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Unexpected legal intake error", error);

    return Response.json(
      { message: "Não foi possível processar a solicitação agora." },
      { status: 500 },
    );
  }
}
