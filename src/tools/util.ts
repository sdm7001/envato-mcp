import { EnvatoApiError, EnvatoAuthError } from "../client.js";

export interface ToolResult {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

/** Wrap an async handler so Envato/client errors become clean tool error results. */
export async function runTool(
  fn: () => Promise<unknown>,
): Promise<ToolResult> {
  try {
    const data = await fn();
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  } catch (err) {
    return { content: [{ type: "text", text: toErrorMessage(err) }], isError: true };
  }
}

function toErrorMessage(err: unknown): string {
  if (err instanceof EnvatoAuthError) {
    return err.message;
  }
  if (err instanceof EnvatoApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return `Unexpected error: ${err.message}`;
  }
  return `Unexpected error: ${String(err)}`;
}
