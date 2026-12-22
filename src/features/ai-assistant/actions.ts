"use server";

import { safetyQuerySchema, safetyMessages } from "./schemas";
import type { SafetyResponse } from "./types";

/**
 * Process a safety query and return localized guidance.
 * This is a server action that provides AI-powered safety assistance
 * in Bengali, Hindi, and English.
 */
export async function getSafetyGuidance(
  query: string,
  lang: "bn" | "hi" | "en"
): Promise<{ success: true; data: SafetyResponse } | { success: false; error: { code: string; message: string } }> {
  const parsed = safetyQuerySchema.safeParse({ query, lang });
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: parsed.error.issues[0]?.message || "Invalid query" },
    };
  }

  const q = parsed.data.query.toLowerCase();
  const messages = safetyMessages[parsed.data.lang];

  // Simple keyword-based categorization
  let category = "general";
  if (q.includes("sos") || q.includes("emergency") || q.includes("danger") || q.includes("ঝুঁকি") || q.includes("संकट")) {
    category = "sos";
  } else if (q.includes("journey") || q.includes("travel") || q.includes("যাত্রা") || q.includes("यात्रा")) {
    category = "journey";
  } else if (q.includes("evidence") || q.includes("proof") || q.includes("রেকর্ড") || q.includes("सबूत")) {
    category = "evidence";
  } else if (q.includes("guardian") || q.includes("गार्जियन") || q.includes("গার্ডিয়ান")) {
    category = "guardian";
  }

  const msg = messages[category as keyof typeof messages] || messages.en.sos;

  const response: SafetyResponse = {
    response: msg.body,
    category,
    suggestedActions: msg.actionText
      ? [{ label: msg.actionText, action: msg.actionUrl || "/home" }]
      : [],
    emergencyNumbers: [
      { name: "Police Emergency", number: "112" },
      { name: "Women Helpline", number: "1091" },
      { name: "Child Helpline", number: "1098" },
      { name: "Ambulance", number: "108" },
      { name: "Railway Police", number: "139" },
    ],
  };

  return { success: true, data: response };
}
