const ENVATO_API_BASE = "https://api.envato.com";
const USER_AGENT =
  "envato-mcp (+https://github.com/sdm7001/envato-mcp) MCP server";

export class EnvatoApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "EnvatoApiError";
    this.status = status;
    this.body = body;
  }
}

/** Thrown when ENVATO_TOKEN is not configured. */
export class EnvatoAuthError extends Error {
  constructor() {
    super(
      "ENVATO_TOKEN is not set. Create a personal token at " +
        "https://build.envato.com/create-token/ and expose it to this server " +
        "via the ENVATO_TOKEN environment variable.",
    );
    this.name = "EnvatoAuthError";
  }
}

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

export class EnvatoClient {
  private readonly token: string | undefined;
  private readonly baseUrl: string;

  constructor(token: string | undefined, baseUrl: string = ENVATO_API_BASE) {
    this.token = token;
    this.baseUrl = baseUrl;
  }

  /** Whether a token is configured. */
  get hasToken(): boolean {
    return typeof this.token === "string" && this.token.length > 0;
  }

  /**
   * Perform an authenticated GET request against the Envato API.
   *
   * @param path API path beginning with "/" (e.g. "/v1/market/total-items.json").
   * @param query Optional query-string parameters; undefined/null values are skipped.
   * @returns The parsed JSON response.
   */
  async get<T = unknown>(path: string, query?: QueryParams): Promise<T> {
    if (!this.hasToken) {
      throw new EnvatoAuthError();
    }

    const url = new URL(path, this.baseUrl);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      throw new EnvatoApiError(
        `Network error while calling Envato API: ${detail}`,
        0,
        null,
      );
    }

    const rawBody = await response.text();
    const parsedBody = parseBody(rawBody);

    if (!response.ok) {
      throw new EnvatoApiError(
        buildErrorMessage(response.status, parsedBody),
        response.status,
        parsedBody,
      );
    }

    return parsedBody as T;
  }
}

function parseBody(raw: string): unknown {
  if (raw.length === 0) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function buildErrorMessage(status: number, body: unknown): string {
  const detail = describeBody(body);

  if (status === 401 || status === 403) {
    return (
      `Envato API returned ${status} (unauthorized). Check that ENVATO_TOKEN ` +
      `is valid and has the required permissions for this endpoint.` +
      (detail ? ` Details: ${detail}` : "")
    );
  }

  if (status === 404) {
    return (
      `Envato API returned 404 (not found). The requested resource does not ` +
      `exist.` + (detail ? ` Details: ${detail}` : "")
    );
  }

  if (status === 429) {
    return (
      `Envato API returned 429 (rate limited). You have exceeded the API rate ` +
      `limit; wait a short while before retrying.` +
      (detail ? ` Details: ${detail}` : "")
    );
  }

  return (
    `Envato API request failed with status ${status}.` +
    (detail ? ` Details: ${detail}` : "")
  );
}

function describeBody(body: unknown): string {
  if (body === null || body === undefined) {
    return "";
  }
  if (typeof body === "string") {
    return body;
  }
  if (typeof body === "object") {
    const record = body as Record<string, unknown>;
    const message =
      record.message ?? record.error_description ?? record.error ?? record.reason;
    if (typeof message === "string") {
      return message;
    }
    try {
      return JSON.stringify(body);
    } catch {
      return "";
    }
  }
  return String(body);
}
