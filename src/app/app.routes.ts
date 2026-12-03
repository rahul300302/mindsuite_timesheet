import { Routes } from '@angular/router';
import { authGuard, permissionGuard, roleGuard, defaultRouteGuard } from './core/auth.guard';
import { ShellComponent } from './layout/shell';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login').then(module => module.LoginComponent) },
  { path: '', component: ShellComponent, canActivate: [authGuard], children: [
    { path: 'access-denied', loadComponent: () => import('./features/dashboard/access-denied').then(module => module.AccessDeniedComponent) },
    { path: '', pathMatch: 'full', canActivate: [defaultRouteGuard], loadComponent: () => import('./features/dashboard/dashboard').then(module => module.DashboardComponent) },
    { path: 'employee/dashboard', canActivate: [roleGuard(['Employee']), permissionGuard('dashboard')], loadComponent: () => import('./features/dashboard/dashboard').then(module => module.DashboardComponent) },
    { path: 'timesheets/daily', canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('daily-timesheet')], loadComponent: () => import('./features/timesheet/daily').then(module => module.DailyTimesheetComponent) },
    { path: 'timesheets/monthly', canActivate: [permissionGuard('monthly-timesheet')], loadComponent: () => import('./features/timesheet/monthly').then(module => module.MonthlyTimesheetComponent) },
    { path: 'leave', canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('leave')], loadComponent: () => import('./features/management/leave').then(module => module.LeaveComponent) },
    { path: 'permission', canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('permission')], loadComponent: () => import('./features/management/permission').then(module => module.PermissionComponent) },
    { path: 'attendance', canActivate: [permissionGuard('attendance')], loadComponent: () => import('./features/management/attendance').then(module => module.AttendanceComponent) },
    { path: 'projects', canActivate: [permissionGuard('projects')], data: { mode: 'projects', title: 'Assigned Projects', section: 'PROJECTS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'holidays', canActivate: [permissionGuard('holidays')], data: { mode: 'holidays', title: 'Company Holidays', section: 'CALENDAR' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'profile', canActivate: [permissionGuard('profile')], loadComponent: () => import('./features/management/profile').then(module => module.ProfileComponent) },
    { path: 'pm/dashboard', canActivate: [roleGuard(['Project Manager']), permissionGuard('dashboard')], loadComponent: () => import('./features/dashboard/pm').then(module => module.PMDashboardComponent) },
    { path: 'pm/approvals', canActivate: [roleGuard(['Project Manager']), permissionGuard('monthly-timesheet')], loadComponent: () => import('./features/dashboard/pm').then(module => module.PMDashboardComponent) },
    { path: 'pm/reports', canActivate: [roleGuard(['Project Manager']), permissionGuard('reports')], data: { mode: 'reports', title: 'Team Reports', section: 'ANALYTICS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/dashboard', canActivate: [roleGuard(['HR Admin']), permissionGuard('dashboard')], loadComponent: () => import('./features/dashboard/hr').then(module => module.HRDashboardComponent) },
    { path: 'hr/employees', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('employees')], loadComponent: () => import('./features/management/employee-management').then(module => module.EmployeeManagementComponent) },
    { path: 'hr/roles', canActivate: [roleGuard(['HR Admin']), permissionGuard('settings')], loadComponent: () => import('./features/management/role-permissions').then(module => module.RolePermissionsComponent) },
    { path: 'hr/departments', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('settings')], data: { mode: 'hr-departments', title: 'Department Management', section: 'ORGANIZATION' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/projects', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('projects')], data: { mode: 'hr-projects', title: 'Project Management', section: 'PROJECTS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/modules', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('modules')], data: { mode: 'modules', title: 'Module Management', section: 'PROJECTS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/tasks', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('tasks')], data: { mode: 'tasks', title: 'Task Management', section: 'PROJECTS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/timesheets', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('hr-final-approval')], data: { mode: 'hr-timesheets', title: 'Timesheet Approvals', section: 'APPROVALS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/leave', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('leave')], data: { mode: 'hr-leave', title: 'Leave Approvals', section: 'APPROVALS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/permission', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('permission')], data: { mode: 'hr-permission', title: 'Permission Approvals', section: 'APPROVALS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'hr/attendance', canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('attendance')], loadComponent: () => import('./features/management/attendance').then(module => module.AttendanceComponent) },
    { path: 'reports', canActivate: [permissionGuard('reports')], data: { mode: 'reports', title: 'Reports & Analytics', section: 'ANALYTICS' }, loadComponent: () => import('./features/management/generic').then(module => module.GenericComponent) },
    { path: 'settings', canActivate: [roleGuard(['HR Admin']), permissionGuard('settings')], loadComponent: () => import('./features/management/settings').then(module => module.SettingsComponent) },
  ] },
  { path: '**', loadComponent: () => import('./features/dashboard/not-found').then(module => module.NotFoundComponent) },
];
