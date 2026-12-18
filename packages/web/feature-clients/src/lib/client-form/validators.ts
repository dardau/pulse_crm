import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { isValidEmail, isValidKzPhone, isValidTaxId } from '@pulse/models';
import { catchError, map, Observable, of, switchMap, timer } from 'rxjs';

const empty = (value: unknown) => value === null || value === '';

export const taxIdValidator: ValidatorFn = (control) =>
  empty(control.value) || isValidTaxId(control.value) ? null : { taxId: true };

export const phoneValidator: ValidatorFn = (control) =>
  empty(control.value) || isValidKzPhone(control.value)
    ? null
    : { phone: true };

export const emailValidator: ValidatorFn = (control) =>
  empty(control.value) || isValidEmail(control.value) ? null : { email: true };

/**
 * Asks the server whether the email is free.
 * timer() works as a debounce: every keystroke re-runs the validator,
 * Angular unsubscribes from the previous run and the request is not sent.
 */
export function uniqueEmailValidator(
  isAvailable: (email: string) => Observable<boolean>,
  debounceMs = 400,
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (empty(control.value) || !isValidEmail(control.value)) {
      return of(null);
    }
    return timer(debounceMs).pipe(
      switchMap(() => isAvailable(control.value)),
      map((available) => (available ? null : { emailTaken: true })),
      // If the check itself fails, the server will validate on save.
      catchError(() => of(null)),
    );
  };
}

/** Form-level rule: a company must have at least one contact person. */
export const companyNeedsContact: ValidatorFn = (group) => {
  const type = group.get('type')?.value;
  const contacts = group.get('contacts') as FormArray | null;
  return type === 'company' && contacts?.length === 0
    ? { contactsRequired: true }
    : null;
};

export const ERROR_MESSAGES: Record<string, string> = {
  required: 'Обязательное поле',
  maxlength: 'Слишком длинное значение',
  min: 'Значение не может быть отрицательным',
  pattern: 'Неверный формат',
  email: 'Неверный email',
  emailTaken: 'Этот email уже используется',
  phone: 'Формат: +7 XXX XXX XX XX',
  taxId: 'Неверный БИН/ИИН (12 цифр с контрольной цифрой)',
};

export function errorMessage(control: AbstractControl | null): string | null {
  if (!control || !control.errors || !(control.touched || control.dirty)) {
    return null;
  }
  const [key, value] = Object.entries(control.errors)[0];
  if (key === 'server') {
    return String(value);
  }
  return ERROR_MESSAGES[key] ?? 'Неверное значение';
}
