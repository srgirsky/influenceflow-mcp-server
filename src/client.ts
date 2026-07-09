/**
 * HTTP client for the InfluenceFlow B2CC API.
 *
 * Thin wrapper around the native fetch API that handles authentication,
 * query parameter serialization, and error parsing.
 */

import { type Config } from "./config.js";
import { parseAPIError, InfluenceFlowAPIError } from "./utils/error-handler.js";

const REQUEST_TIMEOUT_MS = 30_000;

export class InfluenceFlowClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: Config) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl;
  }

  /**
   * Make a GET request to the InfluenceFlow API.
   *
   * @param path - API path relative to the base URL (e.g. "/creators/")
   * @param params - Optional query parameters. Values of undefined/null are omitted.
   *                 Array values are joined with commas. Boolean values are converted to strings.
   * @returns The parsed JSON response body.
   * @throws {InfluenceFlowAPIError} When the API returns a non-2xx status.
   */
  async get<T = unknown>(
    path: string,
    params?: Record<string, string | number | boolean | string[] | undefined>
  ): Promise<T> {
    const url = this.buildUrl(path, params);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
          "User-Agent": "@influencefloworg/mcp-server/0.1.0",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw await parseAPIError(response);
      }

      const text = await response.text();
      if (!text) {
        return {} as T;
      }

      return JSON.parse(text) as T;
    } catch (error) {
      if (error instanceof InfluenceFlowAPIError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new InfluenceFlowAPIError(
          `Request to ${path} timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds`,
          408
        );
      }

      if (
        error instanceof TypeError &&
        error.message.includes("fetch failed")
      ) {
        throw new InfluenceFlowAPIError(
          "Unable to connect to the InfluenceFlow API. Check your network connection and base URL.",
          0,
          {
            suggestion: `Verify INFLUENCEFLOW_BASE_URL is correct: ${this.baseUrl}`,
          }
        );
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Build a full URL with query parameters.
   */
  private buildUrl(
    path: string,
    params?: Record<string, string | number | boolean | string[] | undefined>
  ): string {
    // Ensure path starts with /
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) {
          continue;
        }

        if (Array.isArray(value)) {
          if (value.length > 0) {
            url.searchParams.set(key, value.join(","));
          }
        } else {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }
}
