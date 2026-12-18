import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

export interface SortState {
  field: string;
  direction: 'asc' | 'desc';
}

/**
 * Column header button. Clicking the active column flips the direction,
 * clicking another column sorts by it ascending.
 */
@Component({
  selector: 'ui-sort-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="toggle()" [attr.aria-sort]="ariaSort()">
      <ng-content />
      <span class="arrow" aria-hidden="true">{{ arrow() }}</span>
    </button>
  `,
  styleUrl: './sort-header.component.css',
})
export class SortHeaderComponent {
  readonly field = input.required<string>();
  readonly sort = input.required<SortState>();
  readonly sortChange = output<SortState>();

  private readonly active = computed(() => this.sort().field === this.field());

  protected readonly arrow = computed(() =>
    !this.active() ? '' : this.sort().direction === 'asc' ? '↑' : '↓',
  );

  protected readonly ariaSort = computed(() =>
    !this.active()
      ? 'none'
      : this.sort().direction === 'asc'
        ? 'ascending'
        : 'descending',
  );

  protected toggle(): void {
    const direction =
      this.active() && this.sort().direction === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ field: this.field(), direction });
  }
}
