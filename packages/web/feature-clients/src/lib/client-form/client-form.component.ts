import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError, CLIENT_STATUSES, CLIENT_TYPES } from '@pulse/models';
import { ClientsApi } from '@pulse/web/data-access';
import { NotificationService, TagsInputComponent } from '@pulse/web/ui';
import { of } from 'rxjs';
import { MANAGERS, STATUS_LABELS, TYPE_LABELS } from '../labels';
import { HasUnsavedChanges } from '../unsaved-changes.guard';
import {
  createClientForm,
  createContactForm,
  fillClientForm,
  toClientInput,
} from './client-form.model';
import { errorMessage } from './validators';

@Component({
  selector: 'crm-client-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, TagsInputComponent],
  templateUrl: './client-form.component.html',
  styleUrl: './client-form.component.css',
})
export class ClientFormComponent implements HasUnsavedChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ClientsApi);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  /** Route param, bound by withComponentInputBinding(). Empty for "new". */
  readonly id = input<string>();

  protected readonly form = createClientForm(this.fb, (email) =>
    this.api.isEmailAvailable(email, this.id()),
  );
  protected readonly contacts = this.form.controls.contacts;

  protected readonly types = CLIENT_TYPES;
  protected readonly statuses = CLIENT_STATUSES;
  protected readonly typeLabels = TYPE_LABELS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly managers = MANAGERS;

  protected readonly saving = signal(false);
  protected readonly isEdit = computed(() => !!this.id());

  private readonly type = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });
  protected readonly isCompany = computed(() => this.type() === 'company');
  protected readonly taxIdLabel = computed(() =>
    this.isCompany() ? 'БИН' : 'ИИН',
  );

  /** In edit mode loads the client; in create mode stays empty. */
  protected readonly existing = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => (id ? this.api.get(id) : of(undefined)),
  });

  constructor() {
    effect(() => {
      const client = this.existing.value();
      if (client) {
        untracked(() => fillClientForm(this.form, this.fb, client));
      }
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saving();
  }

  protected error(control: AbstractControl | null): string | null {
    return errorMessage(control);
  }

  protected addContact(): void {
    this.contacts.push(createContactForm(this.fb));
    this.form.markAsDirty();
  }

  protected removeContact(index: number): void {
    this.contacts.removeAt(index);
    this.form.markAsDirty();
  }

  protected submit(): void {
    if (this.form.pending) {
      this.notify.info('Проверяем данные, попробуйте через секунду');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.error('Исправьте ошибки в форме');
      return;
    }

    this.saving.set(true);
    const input = toClientInput(this.form);
    const id = this.id();
    const request = id ? this.api.update(id, input) : this.api.create(input);

    request.subscribe({
      next: (client) => {
        this.form.markAsPristine();
        this.notify.success(id ? 'Клиент обновлён' : 'Клиент создан');
        this.router.navigate(['/clients', client.id]);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.applyServerErrors(err);
      },
    });
  }

  /** Shows 422 validation errors from the API next to the fields. */
  private applyServerErrors(err: HttpErrorResponse): void {
    const details = (err.error as ApiError | null)?.details;
    if (err.status !== 422 || !details) {
      return;
    }
    for (const [field, message] of Object.entries(details)) {
      const control = this.form.get(field);
      control?.setErrors({ server: message });
      control?.markAsTouched();
    }
  }
}
