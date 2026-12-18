import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  linkedSignal,
} from '@angular/core';
import {
  rxResource,
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Client,
  CLIENT_STATUSES,
  CLIENT_TYPES,
  ClientQuery,
  ClientSortField,
  ClientStatus,
  ClientType,
  Page,
  PAGE_SIZES,
  parseClientQuery,
  serializeClientQuery,
} from '@pulse/models';
import { ClientsApi } from '@pulse/web/data-access';
import {
  BadgeComponent,
  PaginatorComponent,
  SortHeaderComponent,
  SortState,
} from '@pulse/web/ui';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { STATUS_LABELS, STATUS_TONES, TYPE_LABELS } from '../labels';

/**
 * Clients table with server-side pagination.
 *
 * The URL is the single source of truth:
 *   URL query params -> query signal -> HTTP request -> table.
 * The UI never changes the query directly, it navigates to a new URL.
 * Thanks to that, reload, back/forward and shared links keep the state.
 */
@Component({
  selector: 'crm-client-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    BadgeComponent,
    PaginatorComponent,
    SortHeaderComponent,
  ],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
})
export class ClientListComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ClientsApi);

  protected readonly statuses = CLIENT_STATUSES;
  protected readonly types = CLIENT_TYPES;
  protected readonly pageSizes = PAGE_SIZES;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusTones = STATUS_TONES;
  protected readonly typeLabels = TYPE_LABELS;

  protected readonly query = toSignal(
    this.route.queryParamMap.pipe(
      map((params) =>
        parseClientQuery(
          Object.fromEntries(params.keys.map((k) => [k, params.get(k)])),
        ),
      ),
    ),
    { requireSync: true },
  );

  /** Re-runs the request every time query() changes; cancels the old one. */
  protected readonly clients = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.api.list(params),
  });

  /**
   * Keeps showing the previous page while the next one loads,
   * so the table does not blink on every click.
   */
  protected readonly page = linkedSignal<
    Page<Client> | undefined,
    Page<Client> | undefined
  >({
    source: () => (this.clients.hasValue() ? this.clients.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });

  /** Search box text: follows the URL, but the user can type ahead of it. */
  protected readonly searchText = linkedSignal(() => this.query().search);

  constructor() {
    toObservable(this.searchText)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((search) => {
        if (search !== this.query().search) {
          this.navigate({ search, page: 1 });
        }
      });
  }

  protected onSearch(value: string): void {
    this.searchText.set(value);
  }

  protected onStatus(value: string): void {
    this.navigate({ status: (value || null) as ClientStatus | null, page: 1 });
  }

  protected onType(value: string): void {
    this.navigate({ type: (value || null) as ClientType | null, page: 1 });
  }

  protected onSort(sort: SortState): void {
    this.navigate({
      sort: { field: sort.field as ClientSortField, direction: sort.direction },
      page: 1,
    });
  }

  protected onPage(page: number): void {
    this.navigate({ page });
  }

  protected onPageSize(pageSize: number): void {
    this.navigate({ pageSize, page: 1 });
  }

  protected resetFilters(): void {
    this.searchText.set('');
    this.router.navigate([], { relativeTo: this.route });
  }

  private navigate(patch: Partial<ClientQuery>): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: serializeClientQuery({ ...this.query(), ...patch }),
    });
  }
}
