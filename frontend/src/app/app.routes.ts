import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./cfp-submission/cfp-submission.component'),
  },
];
