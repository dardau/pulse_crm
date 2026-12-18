export type ClientType = 'company' | 'individual';

export type ClientStatus = 'lead' | 'active' | 'inactive';

export const CLIENT_TYPES: readonly ClientType[] = ['company', 'individual'];

export const CLIENT_STATUSES: readonly ClientStatus[] = [
  'lead',
  'active',
  'inactive',
];

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  position?: string;
}

export interface Address {
  city: string;
  street: string;
  zip: string;
}

export interface Client {
  id: string;
  type: ClientType;
  name: string;
  /** BIN for companies, IIN for individuals (12 digits). */
  taxId: string;
  email: string;
  phone: string;
  status: ClientStatus;
  manager: string;
  /** Annual revenue in KZT. */
  revenue: number;
  tags: string[];
  address: Address;
  contacts: Contact[];
  createdAt: string;
}

/** Payload for create/update requests. */
export type ClientInput = Omit<Client, 'id' | 'createdAt'>;
