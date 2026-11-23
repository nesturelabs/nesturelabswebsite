/** One line of the NDJSON stream that /api/chat sends back to the chat widget. */
export type ChatEvent = { type: "text"; text: string } | { type: "lead_saved" } | { type: "error"; message: string };
