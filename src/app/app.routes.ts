import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/shell-layout.component').then((m) => m.ShellLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/overview-page.component').then((m) => m.OverviewPageComponent),
      },
      {
        path: 'vehicles',
        loadComponent: () =>
          import('./pages/vehicles-page.component').then((m) => m.VehiclesPageComponent),
      },
      {
        path: 'brands',
        loadComponent: () =>
          import('./pages/brands-page.component').then((m) => m.BrandsPageComponent),
      },
      {
        path: 'models',
        loadComponent: () =>
          import('./pages/models-page.component').then((m) => m.ModelsPageComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/users-page.component').then((m) => m.UsersPageComponent),
      },
      {
        path: 'infra',
        loadComponent: () =>
          import('./pages/infra-page.component').then((m) => m.InfraPageComponent),
      },
      {
        path: 'request-lab',
        loadComponent: () =>
          import('./pages/request-lab-page.component').then((m) => m.RequestLabPageComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'overview',
  },
];
