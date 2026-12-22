/**
 * HerRoute — Multilingual AI Safety Assistant Types
 * Provides safety guidance, SOS instructions, and emergency
 * contact information in Bengali, Hindi, and English.
 */

export type AssistantLang = "bn" | "hi" | "en";

export interface SafetyMessage {
  id: string;
  lang: AssistantLang;
  category: "sos" | "journey" | "evidence" | "guardian" | "emergency" | "general";
  title: string;
  body: string;
  actionText?: string;
  actionUrl?: string;
}

export interface SafetyQuery {
  query: string;
  lang: AssistantLang;
}

export interface SafetyResponse {
  response: string;
  category: string;
  suggestedActions: Array<{ label: string; action: string }>;
  emergencyNumbers: Array<{ name: string; number: string }>;
}

export interface AssistantSession {
  id: string;
  lang: AssistantLang;
  messages: Array<{ role: "user" | "assistant"; content: string; timestamp: string }>;
  createdAt: string;
  lastActivity: string;
}
