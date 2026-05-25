/** Client-side error carrying the server's structured error envelope. */
export class FetchError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "FetchError";
  }
}

export async function fetchJson<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const error = body?.error;
    throw new FetchError(
      res.status,
      error?.code ?? "ERROR",
      error?.message ?? "Request failed",
      error?.fields,
    );
  }

  return body as T;
}
