import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Client } from '@pulse/models';
import { ClientsApi } from '@pulse/web/data-access';
import { BadgeComponent, NotificationService } from '@pulse/web/ui';
import { STATUS_LABELS, STATUS_TONES, TYPE_LABELS } from '../labels';

@Component({
  selector: 'crm-client-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe, DatePipe, BadgeComponent],
  templateUrl: './client-details.component.html',
  styleUrl: './client-details.component.css',
})
export class ClientDetailsComponent {
  private readonly api = inject(ClientsApi);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  /** Route param :id, bound by withComponentInputBinding(). */
  readonly id = input.required<string>();

  protected readonly client = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.api.get(id),
  });

  protected readonly deleting = signal(false);
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusTones = STATUS_TONES;
  protected readonly typeLabels = TYPE_LABELS;

  protected formatAddress(c: Client): string {
    const { zip, city, street } = c.address;
    return [zip, city, street].filter(Boolean).join(', ') || '—';
  }

  protected remove(name: string): void {
    if (!confirm(`Удалить клиента «${name}»?`)) {
      return;
    }
    this.deleting.set(true);
    this.api.remove(this.id()).subscribe({
      next: () => {
        this.notify.success('Клиент удалён');
        this.router.navigate(['/clients']);
      },
      error: () => this.deleting.set(false),
    });
  }
}
