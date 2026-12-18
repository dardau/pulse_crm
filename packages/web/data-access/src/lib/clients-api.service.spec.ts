import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DEFAULT_CLIENT_QUERY } from '@pulse/models';
import { firstValueFrom } from 'rxjs';
import { ClientsApi } from './clients-api.service';

describe('ClientsApi', () => {
  let api: ClientsApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ClientsApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends only non-default query params', () => {
    api
      .list({ ...DEFAULT_CLIENT_QUERY, page: 2, status: 'active' })
      .subscribe();

    const req = http.expectOne(
      (r) => r.url === '/api/clients' && r.method === 'GET',
    );
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('status')).toBe('active');
    expect(req.request.params.has('pageSize')).toBe(false);
    req.flush({ items: [], total: 0, page: 2, pageSize: 10 });
  });

  it('maps the email check response to a boolean', async () => {
    const result = firstValueFrom(api.isEmailAvailable('a@b.kz', '7'));

    const req = http.expectOne((r) => r.url === '/api/clients/email-available');
    expect(req.request.params.get('excludeId')).toBe('7');
    req.flush({ available: false });

    expect(await result).toBe(false);
  });
});
