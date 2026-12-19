/** Author-side validation of the documented Host API 1.2 text-card format. */
export interface CardPayload {
  title: string;
  lines: string[];
}

const forbidden = /[\p{Cc}\p{Zl}\p{Zp}<>]|(?!\u200d)\p{Cf}|\b(?:https?|data|javascript|file):|\/\//iu;

function plain(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max &&
    value === value.trim() && value.isWellFormed() && !forbidden.test(value);
}

export function isCardPayload(input: unknown): input is CardPayload {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const { title, lines } = input as CardPayload;
  return Object.keys(input).length === 2 && Object.hasOwn(input, 'title') &&
    Object.hasOwn(input, 'lines') && plain(title, 80) && Array.isArray(lines) &&
    lines.length >= 1 && lines.length <= 12 && Object.keys(lines).length === lines.length &&
    Array.from(lines).every((line) => plain(line, 160));
}

/** Keep the original text in your editor. Validate the result before offering a proposal. */
export function noteLines(text: string): string[] {
  return text.split(/\r\n|[\r\n\u2028\u2029]/u).map((line) => line.trim()).filter(Boolean);
}
