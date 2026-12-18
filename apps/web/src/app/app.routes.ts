import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'clients' },
  {
    path: 'clients',
    loadChildren: () =>
      import('@pulse/web/feature-clients').then((m) => m.clientsRoutes),
  },
  { path: '**', redirectTo: 'clients' },
];
