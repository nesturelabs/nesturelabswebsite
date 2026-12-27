/** What a visitor asked the chat, made safe to keep for analytics. Mirrors the check in *_chat_questions.sql. */

export const MAX_QUESTION = 500;

const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[A-Za-z]{2,}/g;
// A run of digits with phone punctuation; only counted as a phone number with 7+ digits (years and prices stay).
const PHONE = /\+?\(?\d[\d\s().-]{4,}\d/g;

/** Trimmed, whitespace collapsed, emails and phone numbers replaced with "[removed]", at most 500 characters. */
export function scrubQuestion(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(EMAIL, "[removed]")
    .replace(PHONE, (m) => (m.replace(/\D/g, "").length >= 7 ? "[removed]" : m))
    .slice(0, MAX_QUESTION);
}
