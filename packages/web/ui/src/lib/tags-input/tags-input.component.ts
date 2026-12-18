import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * A custom form control: works with formControlName like a native input.
 * The value is a string[]. Enter or comma adds a tag, Backspace on an
 * empty field removes the last one.
 */
@Component({
  selector: 'ui-tags-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagsInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="box" [class.disabled]="disabled()">
      @for (tag of tags(); track tag) {
        <span class="tag">
          {{ tag }}
          <button
            type="button"
            [attr.aria-label]="'Удалить ' + tag"
            [disabled]="disabled()"
            (click)="remove(tag)"
          >
            ×
          </button>
        </span>
      }
      <input
        #field
        [id]="inputId()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        (keydown)="onKeydown($event, field)"
        (blur)="commit(field); onTouched()"
      />
    </div>
  `,
  styleUrl: './tags-input.component.css',
})
export class TagsInputComponent implements ControlValueAccessor {
  readonly placeholder = input('Добавьте тег и нажмите Enter');
  readonly inputId = input<string>();

  protected readonly tags = signal<string[]>([]);
  protected readonly disabled = signal(false);

  private onChange: (value: string[]) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(value: string[] | null): void {
    this.tags.set(value ?? []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected onKeydown(event: KeyboardEvent, field: HTMLInputElement): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.commit(field);
    } else if (event.key === 'Backspace' && !field.value) {
      const last = this.tags().at(-1);
      if (last) {
        this.remove(last);
      }
    }
  }

  protected commit(field: HTMLInputElement): void {
    const tag = field.value.trim().toLowerCase();
    field.value = '';
    if (tag && !this.tags().includes(tag)) {
      this.update([...this.tags(), tag]);
    }
  }

  protected remove(tag: string): void {
    this.update(this.tags().filter((t) => t !== tag));
  }

  private update(tags: string[]): void {
    this.tags.set(tags);
    this.onChange(tags);
  }
}
