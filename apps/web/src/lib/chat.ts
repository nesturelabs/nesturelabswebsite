/** One line of the NDJSON stream that /api/chat sends back to the chat widget. */
export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "lead_saved" }
  | { type: "error"; message: string }
  /** Send the robot spider to a place on the site (see show_on_site in the chat route). */
  | { type: "guide"; place: string; highlight?: string; say: string };
