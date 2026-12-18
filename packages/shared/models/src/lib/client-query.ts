import {
  CLIENT_STATUSES,
  CLIENT_TYPES,
  ClientStatus,
  ClientType,
} from './client.model';
import {
  CLIENT_SORT_FIELDS,
  ClientQuery,
  ClientSortField,
  DEFAULT_CLIENT_QUERY,
} from './pagination.model';

type RawQuery = Record<string, unknown>;

/**
 * The same query format is used in the browser URL and in API requests:
 * ?page=2&pageSize=25&sort=name:asc&search=alt&status=active&type=company
 * Default values are left out to keep URLs short.
 */
export function serializeClientQuery(
  query: ClientQuery,
): Record<string, string> {
  const d = DEFAULT_CLIENT_QUERY;
  const params: Record<string, string> = {};
  if (query.page !== d.page) params['page'] = String(query.page);
  if (query.pageSize !== d.pageSize)
    params['pageSize'] = String(query.pageSize);
  if (
    query.sort.field !== d.sort.field ||
    query.sort.direction !== d.sort.direction
  ) {
    params['sort'] = `${query.sort.field}:${query.sort.direction}`;
  }
  if (query.search.trim()) params['search'] = query.search.trim();
  if (query.status) params['status'] = query.status;
  if (query.type) params['type'] = query.type;
  return params;
}

const MAX_PAGE_SIZE = 100;

/**
 * Turns untrusted query string values into a valid ClientQuery.
 * Anything unknown falls back to the default instead of failing.
 * Example: ?page=2&pageSize=25&sort=name:asc&search=alt&status=active
 */
export function parseClientQuery(raw: RawQuery): ClientQuery {
  const d = DEFAULT_CLIENT_QUERY;
  const [field, direction] = str(raw['sort']).split(':');

  return {
    page: positiveInt(raw['page'], d.page),
    pageSize: Math.min(positiveInt(raw['pageSize'], d.pageSize), MAX_PAGE_SIZE),
    sort: {
      field: oneOf<ClientSortField>(field, CLIENT_SORT_FIELDS, d.sort.field),
      direction:
        direction === 'asc' || direction === 'desc'
          ? direction
          : d.sort.direction,
    },
    search: str(raw['search']).slice(0, 100),
    status: oneOf<ClientStatus | null>(
      str(raw['status']),
      CLIENT_STATUSES,
      null,
    ),
    type: oneOf<ClientType | null>(str(raw['type']), CLIENT_TYPES, null),
  };
}

function str(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function positiveInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function oneOf<T>(value: string, allowed: readonly unknown[], fallback: T): T {
  return allowed.includes(value) ? (value as T) : fallback;
}
