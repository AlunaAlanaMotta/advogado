import { Resend } from "resend";

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function createResendClient() {
  return new Resend(getRequiredEnv("RESEND_API_KEY"));
}

export function getIntakeEmailConfig() {
  return {
    from: getRequiredEnv("LEGAL_INTAKE_FROM_EMAIL"),
    to: getRequiredEnv("LEGAL_INTAKE_TO_EMAIL"),
  };
}
