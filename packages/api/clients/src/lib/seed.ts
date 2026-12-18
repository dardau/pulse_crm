import {
  Client,
  ClientStatus,
  ClientType,
  withControlDigit,
} from '@pulse/models';

const COMPANY_NAMES = [
  'Altyn Logistics',
  'Steppe Foods',
  'Nomad Systems',
  'Kazakh Agro',
  'Baiterek Build',
  'Silk Way Trade',
  'Alatau Energy',
  'Caspian Retail',
  'Turan Media',
  'Saryarka Steel',
  'Kokshe Pharma',
  'Esil Finance',
];

const PEOPLE = [
  'Aigerim Nurlanova',
  'Daniyar Sadykov',
  'Aruzhan Bekova',
  'Timur Akhmetov',
  'Madina Serikova',
  'Yerlan Omarov',
  'Dana Zhakupova',
  'Arman Kassymov',
];

const MANAGERS = ['Aliya K.', 'Bolat S.', 'Zhanna M.', 'Nurlan T.'];
const CITIES = ['Astana', 'Almaty', 'Shymkent', 'Karaganda', 'Aktobe'];
const TAGS = ['vip', 'b2b', 'partner', 'new', 'wholesale', 'retail'];

/** Small deterministic PRNG so the demo data is the same on every start. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

export function createSeedClients(count = 137): Client[] {
  const rnd = random(42);
  const pick = <T>(items: readonly T[]): T =>
    items[Math.floor(rnd() * items.length)];
  const digits = (n: number) =>
    Array.from({ length: n }, () => Math.floor(rnd() * 10)).join('');

  const statuses: ClientStatus[] = ['lead', 'active', 'inactive'];
  const start = Date.UTC(2025, 0, 1);
  const end = Date.UTC(2026, 11, 1);

  return Array.from({ length: count }, (_, i) => {
    const type: ClientType = rnd() < 0.7 ? 'company' : 'individual';
    const person = pick(PEOPLE);
    const name =
      type === 'company'
        ? `${pick(COMPANY_NAMES)} ${i + 1}`
        : `${person} ${i + 1}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.');

    let taxId: string | null = null;
    while (!taxId) {
      taxId = withControlDigit(digits(11));
    }

    return {
      id: String(i + 1),
      type,
      name,
      taxId,
      email: `${slug}@example.kz`,
      phone: `+7701${digits(7)}`,
      status: pick(statuses),
      manager: pick(MANAGERS),
      revenue: Math.round(rnd() * 500) * 100_000,
      tags: [...new Set([pick(TAGS), pick(TAGS)])],
      address: {
        city: pick(CITIES),
        street: `Street ${Math.floor(rnd() * 200) + 1}`,
        zip: `0${digits(5)}`,
      },
      contacts:
        type === 'company'
          ? [
              {
                id: `${i + 1}-1`,
                name: person,
                email: `contact.${i + 1}@example.kz`,
                phone: `+7702${digits(7)}`,
                position: 'Director',
              },
            ]
          : [],
      createdAt: new Date(start + rnd() * (end - start)).toISOString(),
    };
  });
}
