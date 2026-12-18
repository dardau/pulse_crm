import { parseClientQuery, serializeClientQuery } from './client-query';
import { DEFAULT_CLIENT_QUERY } from './pagination.model';

describe('client query', () => {
  it('parses a full query', () => {
    expect(
      parseClientQuery({
        page: '3',
        pageSize: '25',
        sort: 'name:asc',
        search: 'alt',
        status: 'active',
        type: 'company',
      }),
    ).toEqual({
      page: 3,
      pageSize: 25,
      sort: { field: 'name', direction: 'asc' },
      search: 'alt',
      status: 'active',
      type: 'company',
    });
  });

  it('falls back to defaults for bad values', () => {
    expect(
      parseClientQuery({
        page: '-1',
        pageSize: '1000',
        sort: 'password:up',
        status: 'unknown',
      }),
    ).toEqual({ ...DEFAULT_CLIENT_QUERY, pageSize: 100 });
  });

  it('omits default values when serializing', () => {
    expect(serializeClientQuery(DEFAULT_CLIENT_QUERY)).toEqual({});
  });

  it('round-trips through serialize and parse', () => {
    const query = {
      ...DEFAULT_CLIENT_QUERY,
      page: 4,
      sort: { field: 'revenue' as const, direction: 'asc' as const },
      status: 'lead' as const,
    };
    expect(parseClientQuery(serializeClientQuery(query))).toEqual(query);
  });
});
