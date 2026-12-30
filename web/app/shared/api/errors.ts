/** The API answers every error with a problem document (RFC 9457). */
interface Problem {
  detail?: string;
  errors?: Record<string, string>;
}

export function problemOf(error: unknown): { message: string; fields: Record<string, string> } {
  const { status, data } = (error ?? {}) as { status?: number | string; data?: Problem };
  if (status === 429) return { message: "Too many attempts. Please wait and try again.", fields: {} };
  if (status === 409 && data?.detail) return { message: data.detail, fields: {} };
  if (status === 400) {
    return { message: "Please check the marked fields.", fields: data?.errors ?? {} };
  }
  return { message: "Something went wrong. Please try again.", fields: {} };
}
