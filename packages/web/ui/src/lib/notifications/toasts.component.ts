import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from './notification.service';

@Component({
  selector: 'ui-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" aria-live="polite">
      @for (n of service.notifications(); track n.id) {
        <div class="toast" [class]="n.kind" role="status">
          <span>{{ n.text }}</span>
          <button
            type="button"
            aria-label="Закрыть"
            (click)="service.dismiss(n.id)"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
  styleUrl: './toasts.component.css',
})
export class ToastsComponent {
  protected readonly service = inject(NotificationService);
}
