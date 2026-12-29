/** An error whose message is written for the person at the terminal. */
export class UserError extends Error {
  constructor(message, { code = 1, kind = "user" } = {}) { super(message); this.code = code; this.kind = kind; }
}

/** Remove terminal control codes, so text from a model or service cannot move the cursor, set the title or hide output. */
export const clean = (s) => String(s ?? "").replace(/\r\n/g, "\n").replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, "");

const SECRET_PATTERNS = [
  ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["an AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["a GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})/],
  ["a Slack token", /\bxox[abeprs]-[A-Za-z0-9-]{10,}/],
  ["an AI service key", /\b(?:nvapi-[\w-]{20,}|gsk_[A-Za-z0-9]{20,}|sk-(?:or-|ant-|proj-)?[\w-]{20,}|AIza[\w-]{30,})/],
];
/** Names the first thing in the text that looks like a password or key. A safety net, not a guarantee. */
export const findSecret = (text) => SECRET_PATTERNS.find(([, re]) => re.test(text))?.[0] ?? null;
