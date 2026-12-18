import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Client,
  ClientInput,
  ClientQuery,
  Page,
  serializeClientQuery,
} from '@pulse/models';
import { map, Observable } from 'rxjs';

/** Thin HTTP layer: no state, one method per endpoint. */
@Injectable({ providedIn: 'root' })
export class ClientsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/clients';

  list(query: ClientQuery): Observable<Page<Client>> {
    return this.http.get<Page<Client>>(this.baseUrl, {
      params: serializeClientQuery(query),
    });
  }

  get(id: string): Observable<Client> {
    return this.http.get<Client>(`${this.baseUrl}/${id}`);
  }

  create(input: ClientInput): Observable<Client> {
    return this.http.post<Client>(this.baseUrl, input);
  }

  update(id: string, input: ClientInput): Observable<Client> {
    return this.http.put<Client>(`${this.baseUrl}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  isEmailAvailable(email: string, excludeId?: string): Observable<boolean> {
    const params: Record<string, string> = { email };
    if (excludeId) {
      params['excludeId'] = excludeId;
    }
    return this.http
      .get<{ available: boolean }>(`${this.baseUrl}/email-available`, {
        params,
      })
      .pipe(map((r) => r.available));
  }
}
