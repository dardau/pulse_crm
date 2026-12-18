import { Routes } from '@angular/router';
import { unsavedChangesGuard } from './unsaved-changes.guard';

/** Each page is loaded lazily, only when the user opens it. */
export const clientsRoutes: Routes = [
  {
    path: '',
    title: 'Клиенты · Pulse CRM',
    loadComponent: () =>
      import('./client-list/client-list.component').then(
        (m) => m.ClientListComponent,
      ),
  },
  {
    path: 'new',
    title: 'Новый клиент · Pulse CRM',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./client-form/client-form.component').then(
        (m) => m.ClientFormComponent,
      ),
  },
  {
    path: ':id',
    title: 'Клиент · Pulse CRM',
    loadComponent: () =>
      import('./client-details/client-details.component').then(
        (m) => m.ClientDetailsComponent,
      ),
  },
  {
    path: ':id/edit',
    title: 'Редактирование · Pulse CRM',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./client-form/client-form.component').then(
        (m) => m.ClientFormComponent,
      ),
  },
];
