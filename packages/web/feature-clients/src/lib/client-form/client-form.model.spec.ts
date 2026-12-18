import { TestBed } from '@angular/core/testing';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { withControlDigit } from '@pulse/models';
import { firstValueFrom, Observable, of } from 'rxjs';
import {
  createClientForm,
  createContactForm,
  toClientInput,
} from './client-form.model';
import {
  phoneValidator,
  taxIdValidator,
  uniqueEmailValidator,
} from './validators';

describe('client form', () => {
  let fb: NonNullableFormBuilder;
  const validTaxId = withControlDigit('99031130001') as string;

  beforeEach(() => {
    fb = TestBed.inject(NonNullableFormBuilder);
  });

  function fillValid(form: ReturnType<typeof createClientForm>) {
    form.patchValue({
      type: 'individual',
      name: 'Aigerim',
      taxId: validTaxId,
      email: 'aigerim@example.kz',
      phone: '+7 701 123 45 67',
      manager: 'Aliya K.',
      address: { city: 'Astana' },
    });
  }

  it('is valid for an individual without contacts', () => {
    const form = createClientForm(fb, () => of(true));
    fillValid(form);
    expect(form.errors).toBeNull();
  });

  it('requires a contact when the type is company', () => {
    const form = createClientForm(fb, () => of(true));
    fillValid(form);
    form.controls.type.setValue('company');
    expect(form.hasError('contactsRequired')).toBe(true);

    form.controls.contacts.push(createContactForm(fb));
    expect(form.hasError('contactsRequired')).toBe(false);
  });

  it('converts the form value into API input', () => {
    const form = createClientForm(fb, () => of(true));
    fillValid(form);
    form.controls.revenue.setValue('1500000' as unknown as number);
    const input = toClientInput(form);
    expect(input.revenue).toBe(1_500_000);
    expect(input.contacts).toEqual([]);
  });
});

describe('validators', () => {
  it('taxIdValidator', () => {
    expect(taxIdValidator(new FormControl(''))).toBeNull();
    expect(taxIdValidator(new FormControl('123'))).toEqual({ taxId: true });
  });

  it('phoneValidator', () => {
    expect(phoneValidator(new FormControl('+7 701 123 45 67'))).toBeNull();
    expect(phoneValidator(new FormControl('8701'))).toEqual({ phone: true });
  });

  it('uniqueEmailValidator reports a taken email', async () => {
    const validator = uniqueEmailValidator(() => of(false), 0);
    const result = validator(new FormControl('taken@example.kz'));
    expect(await firstValueFrom(result as Observable<unknown>)).toEqual({
      emailTaken: true,
    });
  });

  it('uniqueEmailValidator skips the request for an invalid email', async () => {
    const check = vi.fn(() => of(true));
    const validator = uniqueEmailValidator(check, 0);
    await firstValueFrom(
      validator(new FormControl('nope')) as Observable<unknown>,
    );
    expect(check).not.toHaveBeenCalled();
  });
});
