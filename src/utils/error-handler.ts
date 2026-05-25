/**
 * Error handling utilities for the InfluenceFlow MCP server.
 *
 * Maps InfluenceFlow API error responses to structured MCP tool results
 * so that AI assistants receive clear, actionable error information.
 */

/**
 * Structured error returned by the InfluenceFlow API.
 */
export interface APIErrorResponse {
  error?: {
    code?: string;
    message?: string;
    suggestion?: string;
    docs?: string;
  };
  detail?: string;
  field_errors?: Record<string, string[]>;
}

/**
 * Error thrown when an API request fails.
 */
export class InfluenceFlowAPIError extends Error {
  statusCode: number;
  errorCode?: string;
  suggestion?: string;
  docsUrl?: string;
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number,
    options?: {
      errorCode?: string;
      suggestion?: string;
      docsUrl?: string;
      fieldErrors?: Record<string, string[]>;
    }
  ) {
    super(message);
    this.name = "InfluenceFlowAPIError";
    this.statusCode = statusCode;
    this.errorCode = options?.errorCode;
    this.suggestion = options?.suggestion;
    this.docsUrl = options?.docsUrl;
    this.fieldErrors = options?.fieldErrors;
  }
}

/**
 * Parse an HTTP error response into a structured InfluenceFlowAPIError.
 */
export async function parseAPIError(
  response: Response
): Promise<InfluenceFlowAPIError> {
  let body: APIErrorResponse = {};

  try {
    body = (await response.json()) as APIErrorResponse;
  } catch {
    // Response body may not be valid JSON
  }

  const statusCode = response.status;
  const apiError = body.error;

  // Build a human-readable message
  let message: string;

  if (apiError?.message) {
    message = apiError.message;
  } else if (body.detail) {
    message = body.detail;
  } else {
    message = getDefaultMessageForStatus(statusCode);
  }

  return new InfluenceFlowAPIError(message, statusCode, {
    errorCode: apiError?.code,
    suggestion: apiError?.suggestion,
    docsUrl: apiError?.docs,
    fieldErrors: body.field_errors,
  });
}

/**
 * Format an InfluenceFlowAPIError into MCP tool result content.
 *
 * Returns a structured error message that includes the error code,
 * message, suggestion, and documentation link when available.
 */
export function formatErrorForMCP(error: InfluenceFlowAPIError): string {
  const parts: string[] = [];

  parts.push(`Error: ${error.message}`);

  if (error.errorCode) {
    parts.push(`Code: ${error.errorCode}`);
  }

  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    const fieldMessages = Object.entries(error.fieldErrors)
      .map(([field, errors]) => `  ${field}: ${errors.join(", ")}`)
      .join("\n");
    parts.push(`Field errors:\n${fieldMessages}`);
  }

  if (error.suggestion) {
    parts.push(`Suggestion: ${error.suggestion}`);
  }

  if (error.docsUrl) {
    parts.push(`Documentation: ${error.docsUrl}`);
  }

  return parts.join("\n");
}

/**
 * Format a generic error into MCP tool result content.
 */
export function formatGenericError(error: unknown): string {
  if (error instanceof InfluenceFlowAPIError) {
    return formatErrorForMCP(error);
  }

  if (error instanceof Error) {
    return `Error: ${error.message}`;
  }

  return `Error: An unexpected error occurred`;
}

function getDefaultMessageForStatus(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return "Bad request — the request parameters were invalid.";
    case 401:
      return "Authentication failed — the API key is invalid or missing.";
    case 403:
      return "Access denied — you do not have permission to access this resource.";
    case 404:
      return "Not found — the requested resource does not exist.";
    case 409:
      return "Conflict — the request conflicts with the current state of the resource.";
    case 422:
      return "Validation error — the request data failed validation.";
    case 429:
      return "Rate limit exceeded — too many requests. Please wait before retrying.";
    case 500:
      return "Internal server error — something went wrong on the InfluenceFlow server.";
    case 502:
      return "Bad gateway — the InfluenceFlow server is temporarily unavailable.";
    case 503:
      return "Service unavailable — the InfluenceFlow server is temporarily down for maintenance.";
    default:
      return `HTTP error ${statusCode}`;
  }
}
