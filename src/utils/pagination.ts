/**
 * Pagination utilities for the InfluenceFlow MCP server.
 *
 * The InfluenceFlow API uses page-based pagination with a standard
 * response envelope containing data, meta, and links fields.
 */

/**
 * Pagination metadata returned by the API.
 */
export interface PaginationMeta {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

/**
 * Pagination links for navigating between pages.
 */
export interface PaginationLinks {
  first?: string;
  last?: string;
  next?: string;
  prev?: string;
}

/**
 * Standard paginated API response envelope.
 */
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

/**
 * Format a paginated response into a string suitable for MCP tool output.
 *
 * Includes the data as JSON plus a human-readable pagination summary
 * so the AI agent knows whether more pages are available.
 */
export function formatPaginatedResponse<T>(
  response: PaginatedResponse<T>,
  resourceName: string
): string {
  const { meta } = response;

  const summary = [
    `Showing ${response.data.length} ${resourceName} (page ${meta.page} of ${meta.total_pages}, ${meta.total} total)`,
  ];

  if (meta.page < meta.total_pages) {
    summary.push(
      `More results available — request page ${meta.page + 1} to see the next page.`
    );
  }

  return JSON.stringify(
    {
      data: response.data,
      pagination: {
        total: meta.total,
        page: meta.page,
        per_page: meta.per_page,
        total_pages: meta.total_pages,
        has_next: meta.page < meta.total_pages,
        has_prev: meta.page > 1,
      },
      summary: summary.join(" "),
    },
    null,
    2
  );
}

/**
 * Build pagination query parameters from optional page/per_page inputs.
 */
export function buildPaginationParams(
  page?: number,
  perPage?: number
): Record<string, string> {
  const params: Record<string, string> = {};

  if (page !== undefined && page > 0) {
    params.page = String(page);
  }

  if (perPage !== undefined && perPage > 0) {
    params.per_page = String(Math.min(perPage, 100)); // API max is 100
  }

  return params;
}
