export type Mode = "nest" | "roam" | "rest" | "follow" | "drag" | "chat" | "guide";

/** Opening the chat stops the spider — except in the homepage nest, which must not turn into a second spider. */
export function modeOnOpen(mode: Mode): Mode {
  return mode === "nest" ? "nest" : "chat";
}

/** Where the spider goes when the chat closes. */
export function modeAfterClose(s: { onHome: boolean; footerOnScreen: boolean; following: boolean }): Mode {
  if (s.onHome && !s.footerOnScreen) return "nest";
  return s.following ? "follow" : "roam";
}
