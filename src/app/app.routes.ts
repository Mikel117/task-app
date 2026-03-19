import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/organisms/task-list/task-list').then(m => m.TaskList) },
  { path: '**', redirectTo: '' },
];
