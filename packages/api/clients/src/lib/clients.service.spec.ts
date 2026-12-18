import {
  Client,
  ClientInput,
  ClientQuery,
  DEFAULT_CLIENT_QUERY,
  withControlDigit,
} from '@pulse/models';
import { ClientsService, ValidationError } from './clients.service';
import { createSeedClients } from './seed';

const query = (patch: Partial<ClientQuery> = {}): ClientQuery => ({
  ...DEFAULT_CLIENT_QUERY,
  ...patch,
});

const validInput = (patch: Partial<ClientInput> = {}): ClientInput => ({
  type: 'individual',
  name: 'Test Client',
  taxId: withControlDigit('99031130001') as string,
  email: 'test.client@example.com',
  phone: '+7 701 000 00 00',
  status: 'lead',
  manager: 'Aliya K.',
  revenue: 0,
  tags: [],
  address: { city: 'Astana', street: 'Main 1', zip: '010000' },
  contacts: [],
  ...patch,
});

describe('ClientsService', () => {
  let service: ClientsService;
  let seed: Client[];

  beforeEach(() => {
    seed = createSeedClients(40);
    service = new ClientsService(seed);
  });

  describe('list', () => {
    it('returns one page and the total count', () => {
      const page = service.list(query({ page: 2, pageSize: 15 }));
      expect(page.items).toHaveLength(15);
      expect(page.total).toBe(40);
      expect(page.page).toBe(2);
    });

    it('returns a partial last page', () => {
      const page = service.list(query({ page: 3, pageSize: 15 }));
      expect(page.items).toHaveLength(10);
    });

    it('filters by status and type', () => {
      const page = service.list(
        query({ status: 'active', type: 'company', pageSize: 100 }),
      );
      expect(page.items.length).toBeGreaterThan(0);
      expect(
        page.items.every((c) => c.status === 'active' && c.type === 'company'),
      ).toBe(true);
    });

    it('searches by name, email and tax id', () => {
      const target = seed[5];
      expect(
        service.list(query({ search: target.taxId })).items,
      ).toContainEqual(target);
      expect(
        service.list(query({ search: target.name.toUpperCase() })).items,
      ).toContainEqual(target);
    });

    it('sorts by revenue in both directions', () => {
      const asc = service.list(
        query({ sort: { field: 'revenue', direction: 'asc' }, pageSize: 100 }),
      ).items;
      const desc = service.list(
        query({ sort: { field: 'revenue', direction: 'desc' }, pageSize: 100 }),
      ).items;
      expect(asc[0].revenue).toBeLessThanOrEqual(asc[asc.length - 1].revenue);
      expect(desc[0].revenue).toBe(asc[asc.length - 1].revenue);
    });
  });

  describe('create / update', () => {
    it('creates a client and normalizes the phone', () => {
      const created = service.create(validInput());
      expect(created.id).toBeDefined();
      expect(created.phone).toBe('+77010000000');
      expect(service.getById(created.id)).toEqual(created);
    });

    it('rejects a duplicate email', () => {
      expect(() =>
        service.create(validInput({ email: seed[0].email })),
      ).toThrow(ValidationError);
    });

    it('allows keeping the own email on update', () => {
      const created = service.create(validInput());
      const updated = service.update(
        created.id,
        validInput({ name: 'Renamed' }),
      );
      expect(updated?.name).toBe('Renamed');
    });

    it('requires a contact for companies', () => {
      try {
        service.create(validInput({ type: 'company' }));
        throw new Error('should fail');
      } catch (e) {
        expect((e as ValidationError).details['contacts']).toBeDefined();
      }
    });
  });
});
