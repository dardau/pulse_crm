import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** Asks before leaving a page with an edited, unsaved form. */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (
  component,
) =>
  !component.hasUnsavedChanges() ||
  confirm('Есть несохранённые изменения. Уйти со страницы?');
