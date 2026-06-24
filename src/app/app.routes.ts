import {Routes} from '@angular/router';
import {LayoutComponent} from './layout';

export const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
        children: [
            { path: '', loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'schedule', loadComponent: () => import('./pages/schedule.component').then(m => m.ScheduleComponent) },
            { path: 'batches', loadComponent: () => import('./pages/batches.component').then(m => m.BatchesComponent) },
            { path: 'machines', loadComponent: () => import('./pages/machines.component').then(m => m.MachinesComponent) },
            { path: 'line/:id', loadComponent: () => import('./pages/line-view.component').then(m => m.LineViewComponent) },
            { path: 'devices', loadComponent: () => import('./pages/devices.component').then(m => m.DevicesComponent) },
            { path: 'operator', loadComponent: () => import('./pages/operator.component').then(m => m.OperatorComponent) },
            { path: 'capacity', loadComponent: () => import('./pages/capacity.component').then(m => m.CapacityComponent) },
            { path: 'admin', loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
        ]
    }
];
