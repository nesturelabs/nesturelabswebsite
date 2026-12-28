/**
 * Response headers both apps send, imported by their next.config.ts.
 * 'unsafe-inline' scripts stay: Next's own inline bootstrap needs it, and a per-request nonce would make every
 * page render dynamically. The policy still blocks third-party scripts, framing, plugins and off-site form posts.
 * A new external script, font or fetch target has to be added here or the browser will block it.
 */
export function securityHeaders(dev = false): { key: string; value: string }[] {
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:", // editors paste image URLs from anywhere
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "frame-src https:", // booking page and client-site previews
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ];
}
