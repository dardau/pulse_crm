import { ClientStatus, ClientType } from './client.model';

export type SortDirection = 'asc' | 'desc';

export const CLIENT_SORT_FIELDS = [
  'name',
  'status',
  'revenue',
  'createdAt',
] as const;

export type ClientSortField = (typeof CLIENT_SORT_FIELDS)[number];

export interface Sort<F extends string = string> {
  field: F;
  direction: SortDirection;
}

export const PAGE_SIZES = [10, 25, 50] as const;

export interface ClientQuery {
  page: number;
  pageSize: number;
  sort: Sort<ClientSortField>;
  search: string;
  status: ClientStatus | null;
  type: ClientType | null;
}

export const DEFAULT_CLIENT_QUERY: ClientQuery = {
  page: 1,
  pageSize: 10,
  sort: { field: 'createdAt', direction: 'desc' },
  search: '',
  status: null,
  type: null,
};

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  message: string;
  details?: Record<string, string>;
}
