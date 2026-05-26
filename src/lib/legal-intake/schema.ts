import { z } from "zod";

export const lawAreaValues = [
  "trabalhista",
  "familia",
  "civel",
  "consumidor",
  "criminal",
  "previdenciario",
  "empresarial",
  "imobiliario",
  "outro",
] as const;

export const contactPreferenceValues = [
  "whatsapp",
  "email",
  "telefone",
] as const;

export const minCaseDescriptionLength = 120;

const phoneRegex = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;

export const lawAreaSchema = z.object({
  lawArea: z.enum(lawAreaValues, {
    message: "Selecione a área do direito mais próxima do seu caso.",
  }),
});

export const caseDescriptionSchema = z.object({
  caseDescription: z
    .string()
    .trim()
    .min(
      minCaseDescriptionLength,
      `Descreva o caso com pelo menos ${minCaseDescriptionLength} caracteres.`,
    ),
});

export const contactSchema = z.object({
  contact: z.object({
    email: z
      .string()
      .trim()
      .email("Informe um e-mail válido para receber a confirmação."),
    name: z
      .string()
      .trim()
      .min(3, "Informe seu nome completo.")
      .refine((name) => name.split(/\s+/).length >= 2, {
        message: "Informe nome e sobrenome.",
      }),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, "Informe um telefone com DDD válido."),
    preference: z.enum(contactPreferenceValues, {
      message: "Escolha a preferência de contato.",
    }),
  }),
});

export const legalIntakeSchema = lawAreaSchema
  .merge(caseDescriptionSchema)
  .merge(contactSchema);

export type LegalIntakeData = z.infer<typeof legalIntakeSchema>;
