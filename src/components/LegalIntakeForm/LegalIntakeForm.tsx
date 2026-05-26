"use client";

import { useMemo, useState } from "react";
import { CaseDescriptionStep } from "@/components/CaseDescriptionStep";
import { ContactStep, type ContactData } from "@/components/ContactStep";
import { LawAreaStep, type LawAreaId, lawAreas } from "@/components/LawAreaStep";
import { ProgressLine } from "@/components/ProgressLine";
import {
  caseDescriptionSchema,
  contactSchema,
  lawAreaSchema,
  legalIntakeSchema,
  minCaseDescriptionLength,
} from "@/lib/legal-intake/schema";
import styles from "./LegalIntakeForm.module.css";

const steps = ["Área do direito", "Descrição do caso", "Contato"];

type FormData = {
  caseDescription: string;
  contact: ContactData;
  lawArea: LawAreaId | null;
};

type FormErrors = {
  caseDescription?: string;
  contact?: Partial<Record<keyof ContactData, string>>;
  lawArea?: string;
};

export function LegalIntakeForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<"error" | "success" | null>(
    null,
  );
  const [formData, setFormData] = useState<FormData>({
    caseDescription: "",
    contact: {
      email: "",
      name: "",
      phone: "",
      preference: "whatsapp",
    },
    lawArea: null,
  });

  const selectedAreaLabel = useMemo(() => {
    return lawAreas.find((area) => area.id === formData.lawArea)?.title ?? null;
  }, [formData.lawArea]);

  const hasValidContact =
    contactSchema.safeParse({ contact: formData.contact }).success;

  const canContinue =
    (currentStep === 0 &&
      lawAreaSchema.safeParse({ lawArea: formData.lawArea }).success) ||
    (currentStep === 1 &&
      caseDescriptionSchema.safeParse({
        caseDescription: formData.caseDescription,
      }).success) ||
    (currentStep === 2 && hasValidContact);

  function getFirstIssue(path: Array<string | number>) {
    const result = legalIntakeSchema.safeParse(formData);

    if (result.success) {
      return undefined;
    }

    return result.error.issues.find((issue) => {
      return path.every((segment, index) => issue.path[index] === segment);
    })?.message;
  }

  function validateCurrentStep() {
    if (currentStep === 0) {
      const result = lawAreaSchema.safeParse({ lawArea: formData.lawArea });
      const lawArea = result.success ? undefined : result.error.issues[0]?.message;

      setErrors((currentErrors) => ({ ...currentErrors, lawArea }));
      return result.success;
    }

    if (currentStep === 1) {
      const result = caseDescriptionSchema.safeParse({
        caseDescription: formData.caseDescription,
      });
      const caseDescription = result.success
        ? undefined
        : result.error.issues[0]?.message;

      setErrors((currentErrors) => ({ ...currentErrors, caseDescription }));
      return result.success;
    }

    const result = contactSchema.safeParse({ contact: formData.contact });

    if (result.success) {
      setErrors((currentErrors) => ({ ...currentErrors, contact: {} }));
      return true;
    }

    setErrors((currentErrors) => ({
      ...currentErrors,
      contact: {
        email: getFirstIssue(["contact", "email"]),
        name: getFirstIssue(["contact", "name"]),
        phone: getFirstIssue(["contact", "phone"]),
        preference: getFirstIssue(["contact", "preference"]),
      },
    }));

    return false;
  }

  function handlePrevious() {
    setSubmitMessage(null);
    setSubmitStatus(null);
    setCurrentStep((step) => Math.max(step - 1, 0));
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    setSubmitMessage(null);
    setSubmitStatus(null);

    try {
      const response = await fetch("/api/legal-intake", {
        body: JSON.stringify(formData),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setSubmitStatus("error");
        setSubmitMessage(
          data.message ?? "Não foi possível enviar a solicitação agora.",
        );
        return;
      }

      setSubmitStatus("success");
      setSubmitMessage(
        data.message ??
          "Solicitação recebida. Em breve o escritório entrará em contato.",
      );
    } catch {
      setSubmitStatus("error");
      setSubmitMessage(
        "Não foi possível conectar ao servidor. Tente novamente em instantes.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleNext() {
    if (!validateCurrentStep()) {
      return;
    }

    if (currentStep === steps.length - 1) {
      await handleSubmit();
      return;
    }

    setSubmitMessage(null);
    setSubmitStatus(null);
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <div className={styles.formShell}>
      <ProgressLine currentStep={currentStep} steps={steps} />

      <div className={styles.content}>
        {currentStep === 0 && (
          <LawAreaStep
            error={errors.lawArea}
            value={formData.lawArea}
            onChange={(lawArea) => {
              setErrors((currentErrors) => ({
                ...currentErrors,
                lawArea: undefined,
              }));
              setFormData((data) => ({ ...data, lawArea }));
            }}
          />
        )}

        {currentStep === 1 && (
          <CaseDescriptionStep
            error={errors.caseDescription}
            minLength={minCaseDescriptionLength}
            value={formData.caseDescription}
            onChange={(caseDescription) => {
              setErrors((currentErrors) => ({
                ...currentErrors,
                caseDescription: undefined,
              }));
              setFormData((data) => ({ ...data, caseDescription }));
            }}
          />
        )}

        {currentStep === 2 && (
          <ContactStep
            errors={errors.contact}
            value={formData.contact}
            onChange={(contact) => {
              setErrors((currentErrors) => ({
                ...currentErrors,
                contact: {},
              }));
              setFormData((data) => ({ ...data, contact }));
            }}
          />
        )}
      </div>

      <footer className={styles.footer}>
        <div className={styles.summary}>
          <span className={styles.summaryLabel}>Área selecionada</span>
          <strong>{selectedAreaLabel ?? "Ainda não informada"}</strong>
          <small>As informações são enviadas com segurança ao escritório.</small>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.secondaryButton}
            disabled={currentStep === 0 || isSubmitting}
            onClick={handlePrevious}
            type="button"
          >
            Voltar
          </button>
          <button
            className={styles.primaryButton}
            disabled={!canContinue || isSubmitting}
            onClick={handleNext}
            type="button"
          >
            {isSubmitting
              ? "Enviando..."
              : currentStep === steps.length - 1
                ? "Enviar solicitação"
                : "Continuar"}
          </button>
        </div>
      </footer>

      {submitMessage ? (
        <p className={styles.submitMessage} data-status={submitStatus}>
          {submitMessage}
        </p>
      ) : null}
    </div>
  );
}
