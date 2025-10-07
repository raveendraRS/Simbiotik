import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { authGuard } from './core/authGaurds/auth-guard';
import { MainDashboard } from './shared/Components/main-dashboard/main-dashboard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'weather',
    loadComponent: () => import('./modules/weather/weather').then(c => c.Weather),
    canActivate: [authGuard],
    data: {
      isModule: true,
      moduleName: 'Weather' // matches *ngSwitchCase="'Weather'"
    }
  },
  {
    path: 'todos',
    loadComponent: () => import('./modules/todo/todos').then(c => c.Todos),
    canActivate: [authGuard],
    data: {
      isModule: true,
      moduleName: 'Todo'
    }
  },
  {
    path: 'mapRouting',
    loadComponent: () => import('./modules/map/map.routing').then(c => c.MapRoutingComponent),
    canActivate: [authGuard],
    data: {
      isModule: true,
      moduleName: 'Map'
    }
  },
  {
    path: 'home',
    component: MainDashboard,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
