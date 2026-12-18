import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import { Client, ClientQuery, Page } from '@pulse/models';
import { ClientsApi } from '@pulse/web/data-access';
import { BehaviorSubject, map, of } from 'rxjs';
import { ClientListComponent } from './client-list.component';

const client = (id: string, name: string): Client => ({
  id,
  name,
  type: 'company',
  taxId: '000000000000',
  email: `${id}@example.kz`,
  phone: '+77010000000',
  status: 'active',
  manager: 'Aliya K.',
  revenue: 1000,
  tags: [],
  address: { city: 'Astana', street: '', zip: '' },
  contacts: [],
  createdAt: '2026-11-01T00:00:00.000Z',
});

describe('ClientListComponent', () => {
  let params: BehaviorSubject<Record<string, string>>;
  let list: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    params = new BehaviorSubject<Record<string, string>>({ page: '2' });
    list = vi.fn((query: ClientQuery) =>
      of<Page<Client>>({
        items: [client('1', 'Altyn Logistics'), client('2', 'Steppe Foods')],
        total: 42,
        page: query.page,
        pageSize: query.pageSize,
      }),
    );

    TestBed.configureTestingModule({
      imports: [ClientListComponent],
      providers: [
        provideRouter([]),
        { provide: ClientsApi, useValue: { list } },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: params.pipe(map(convertToParamMap)) },
        },
      ],
    });
  });

  it('loads the page described by the URL', async () => {
    const fixture = TestBed.createComponent(ClientListComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(list).toHaveBeenCalledWith(expect.objectContaining({ page: 2 }));
    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('11–20 из 42');
  });

  it('resets to page 1 when a filter changes', async () => {
    const fixture = TestBed.createComponent(ClientListComponent);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    await fixture.whenStable();
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector(
      'select[aria-label="Статус"]',
    );
    select.value = 'lead';
    select.dispatchEvent(new Event('change'));

    expect(navigate).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: { status: 'lead' } }),
    );
  });
});
