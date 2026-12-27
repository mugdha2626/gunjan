/** An error whose message is safe and useful to show the person using the app. */
export class HttpError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.headers = headers;
  }
}

/**
 * Describes an unexpected error for the log without its message. Messages can quote
 * Sarvam's reply, and so a child's words, or even the API key. Names and code lines can't.
 */
export function describe(error) {
  const where = String(error?.stack ?? '').split('\n').find((line) => /^\s+at /.test(line));
  return [error?.name ?? 'Error', error?.status, where?.trim()].filter(Boolean).join(' ');
}
