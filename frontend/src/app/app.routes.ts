import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./cfp-submission/cfp-submission.component'),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./cfp-dashboard/cfp-dashboard.component'),
  },
];
