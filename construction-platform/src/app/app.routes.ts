import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { MainLayoutComponent } from './layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProjectsListComponent } from './features/projects/projects-list.component';
import { ProjectDetailComponent } from './features/projects/project-detail.component';
import { TasksComponent } from './features/tasks/tasks.component';
import { ResourcesComponent } from './features/resources/resources.component';
import { ScheduleComponent } from './features/schedule/schedule.component';
import { AnalyticsComponent } from './features/analytics/analytics.component';
import { SettingsComponent } from './features/settings/settings.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'projects',
        component: ProjectsListComponent
      },
      {
        path: 'projects/:id',
        component: ProjectDetailComponent
      },
      {
        path: 'tasks',
        component: TasksComponent
      },
      {
        path: 'resources',
        component: ResourcesComponent
      },
      {
        path: 'schedule',
        component: ScheduleComponent
      },
      {
        path: 'analytics',
        component: AnalyticsComponent
      },
      {
        path: 'settings',
        component: SettingsComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
