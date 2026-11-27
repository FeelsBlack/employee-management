import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@core/auth/auth.guard';
import { BackofficeLayoutComponent } from '@shared/layouts/backoffice-layout/backoffice-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Login — Employee Management Backoffice',
    loadComponent: () =>
      import('@features/auth/pages/login-page/login-page.component').then(
        (m) => m.LoginPageComponent,
      ),
  },
  {
    path: '',
    component: BackofficeLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'employees',
      },
      {
        path: 'employees',
        title: 'Employee List — Employee Management Backoffice',
        loadComponent: () =>
          import('@features/employees/pages/employee-list-page/employee-list-page.component').then(
            (m) => m.EmployeeListPageComponent,
          ),
      },
      {
        path: 'employees/add',
        title: 'Add Employee — Employee Management Backoffice',
        loadComponent: () =>
          import('@features/employees/pages/employee-add-page/employee-add-page.component').then(
            (m) => m.EmployeeAddPageComponent,
          ),
      },
      {
        path: 'employees/:username/edit',
        title: 'Edit Employee — Employee Management Backoffice',
        loadComponent: () =>
          import('@features/employees/pages/employee-add-page/employee-add-page.component').then(
            (m) => m.EmployeeAddPageComponent,
          ),
      },
      {
        path: 'employees/:username',
        title: 'Employee Detail — Employee Management Backoffice',
        loadComponent: () =>
          import('@features/employees/pages/employee-detail-page/employee-detail-page.component').then(
            (m) => m.EmployeeDetailPageComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'employees',
  },
];
