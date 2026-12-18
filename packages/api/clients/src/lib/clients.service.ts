import {
  ApiError,
  Client,
  ClientInput,
  ClientQuery,
  isValidEmail,
  isValidKzPhone,
  isValidTaxId,
  normalizePhone,
  Page,
} from '@pulse/models';
import { createSeedClients } from './seed';

export class ValidationError extends Error {
  constructor(readonly details: Record<string, string>) {
    super('Validation failed');
  }

  toApiError(): ApiError {
    return { message: this.message, details: this.details };
  }
}

/**
 * In-memory clients storage. Filtering, sorting and pagination
 * happen here, on the server: the browser only receives one page.
 */
export class ClientsService {
  private clients: Client[];
  private nextId: number;

  constructor(seed: Client[] = createSeedClients()) {
    this.clients = [...seed];
    this.nextId = this.clients.length + 1;
  }

  list(query: ClientQuery): Page<Client> {
    const search = query.search.trim().toLowerCase();

    const filtered = this.clients.filter(
      (c) =>
        (!query.status || c.status === query.status) &&
        (!query.type || c.type === query.type) &&
        (!search ||
          c.name.toLowerCase().includes(search) ||
          c.email.toLowerCase().includes(search) ||
          c.taxId.includes(search)),
    );

    const { field, direction } = query.sort;
    const factor = direction === 'asc' ? 1 : -1;
    const sorted = [...filtered].sort((a, b) => {
      const left = a[field];
      const right = b[field];
      const result =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right));
      return result * factor || a.id.localeCompare(b.id);
    });

    const start = (query.page - 1) * query.pageSize;
    return {
      items: sorted.slice(start, start + query.pageSize),
      total: sorted.length,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  getById(id: string): Client | undefined {
    return this.clients.find((c) => c.id === id);
  }

  isEmailTaken(email: string, excludeId?: string): boolean {
    const normalized = email.trim().toLowerCase();
    return this.clients.some(
      (c) => c.email.toLowerCase() === normalized && c.id !== excludeId,
    );
  }

  create(input: ClientInput): Client {
    this.validate(input);
    const client: Client = {
      ...this.normalize(input),
      id: String(this.nextId++),
      createdAt: new Date().toISOString(),
    };
    this.clients.push(client);
    return client;
  }

  update(id: string, input: ClientInput): Client | undefined {
    const index = this.clients.findIndex((c) => c.id === id);
    if (index === -1) {
      return undefined;
    }
    this.validate(input, id);
    const updated: Client = {
      ...this.clients[index],
      ...this.normalize(input),
    };
    this.clients[index] = updated;
    return updated;
  }

  remove(id: string): boolean {
    const before = this.clients.length;
    this.clients = this.clients.filter((c) => c.id !== id);
    return this.clients.length < before;
  }

  private normalize(input: ClientInput): ClientInput {
    return {
      ...input,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: normalizePhone(input.phone),
      contacts: input.contacts.map((c) => ({
        ...c,
        phone: normalizePhone(c.phone),
      })),
    };
  }

  private validate(input: ClientInput, id?: string): void {
    const errors: Record<string, string> = {};

    if (!input.name?.trim()) errors['name'] = 'Name is required';
    if (!isValidTaxId(input.taxId ?? '')) errors['taxId'] = 'Invalid BIN/IIN';
    if (!isValidEmail(input.email ?? '')) {
      errors['email'] = 'Invalid email';
    } else if (this.isEmailTaken(input.email, id)) {
      errors['email'] = 'Email is already used';
    }
    if (!isValidKzPhone(input.phone ?? '')) errors['phone'] = 'Invalid phone';
    if (input.revenue < 0) errors['revenue'] = 'Revenue must be positive';
    if (input.type === 'company' && input.contacts.length === 0) {
      errors['contacts'] = 'A company needs at least one contact';
    }

    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }
  }
}
