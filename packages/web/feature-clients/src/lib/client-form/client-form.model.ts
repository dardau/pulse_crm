import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import {
  Client,
  ClientInput,
  ClientStatus,
  ClientType,
  Contact,
} from '@pulse/models';
import { Observable } from 'rxjs';
import {
  companyNeedsContact,
  emailValidator,
  phoneValidator,
  taxIdValidator,
  uniqueEmailValidator,
} from './validators';

export type ContactForm = FormGroup<{
  id: FormControl<string>;
  name: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  position: FormControl<string>;
}>;

export type ClientForm = ReturnType<typeof createClientForm>;

/** Builds the typed form. Every control has a known type, no `any`. */
export function createClientForm(
  fb: NonNullableFormBuilder,
  isEmailAvailable: (email: string) => Observable<boolean>,
) {
  return fb.group(
    {
      type: fb.control<ClientType>('company'),
      name: fb.control('', [Validators.required, Validators.maxLength(120)]),
      taxId: fb.control('', [Validators.required, taxIdValidator]),
      email: fb.control('', {
        validators: [Validators.required, emailValidator],
        asyncValidators: [uniqueEmailValidator(isEmailAvailable)],
      }),
      phone: fb.control('', [Validators.required, phoneValidator]),
      status: fb.control<ClientStatus>('lead'),
      manager: fb.control('', Validators.required),
      revenue: fb.control(0, [Validators.required, Validators.min(0)]),
      tags: fb.control<string[]>([]),
      address: fb.group({
        city: fb.control('', Validators.required),
        street: fb.control(''),
        zip: fb.control('', Validators.pattern(/^\d{6}$/)),
      }),
      contacts: fb.array<ContactForm>([]),
    },
    { validators: companyNeedsContact },
  );
}

export function createContactForm(
  fb: NonNullableFormBuilder,
  contact?: Contact,
): ContactForm {
  return fb.group({
    id: fb.control(contact?.id ?? crypto.randomUUID()),
    name: fb.control(contact?.name ?? '', Validators.required),
    email: fb.control(contact?.email ?? '', [
      Validators.required,
      emailValidator,
    ]),
    phone: fb.control(contact?.phone ?? '', phoneValidator),
    position: fb.control(contact?.position ?? ''),
  });
}

/** Puts a loaded client into the form, rebuilding the contacts array. */
export function fillClientForm(
  form: ClientForm,
  fb: NonNullableFormBuilder,
  client: Client,
): void {
  const contacts = form.controls.contacts as FormArray<ContactForm>;
  contacts.clear();
  client.contacts.forEach((c) => contacts.push(createContactForm(fb, c)));
  form.patchValue(client);
  form.markAsPristine();
}

export function toClientInput(form: ClientForm): ClientInput {
  const value = form.getRawValue();
  return {
    ...value,
    revenue: Number(value.revenue),
    contacts: value.contacts.map((c) => ({
      ...c,
      position: c.position || undefined,
    })),
  };
}
