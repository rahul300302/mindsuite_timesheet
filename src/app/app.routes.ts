import { Routes } from '@angular/router';
import { authGuard, permissionGuard, roleGuard, defaultRouteGuard } from './core/auth.guard';
import { LoginComponent } from './features/auth/login';
import { ShellComponent } from './layout/shell';
import { DashboardComponent } from './features/dashboard/dashboard';
import { PMDashboardComponent } from './features/dashboard/pm';
import { HRDashboardComponent } from './features/dashboard/hr';
import { AccessDeniedComponent } from './features/dashboard/access-denied';
import { DailyTimesheetComponent } from './features/timesheet/daily';
import { MonthlyTimesheetComponent } from './features/timesheet/monthly';
import { LeaveComponent } from './features/management/leave';
import { PermissionComponent } from './features/management/permission';
import { ProfileComponent } from './features/management/profile';
import { GenericComponent } from './features/management/generic';
import { AttendanceComponent } from './features/management/attendance';
import { EmployeeManagementComponent } from './features/management/employee-management';
import { RolePermissionsComponent } from './features/management/role-permissions';
import { SettingsComponent } from './features/management/settings';
import { NotFoundComponent } from './features/dashboard/not-found';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: ShellComponent, canActivate: [authGuard], children: [
    { path: 'access-denied', component: AccessDeniedComponent },
    { path: '', pathMatch: 'full', canActivate: [defaultRouteGuard], component: DashboardComponent },
    { path: 'employee/dashboard', component: DashboardComponent, canActivate: [roleGuard(['Employee']), permissionGuard('dashboard')] },
    { path: 'timesheets/daily', component: DailyTimesheetComponent, canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('daily-timesheet')] },
    { path: 'timesheets/monthly', component: MonthlyTimesheetComponent, canActivate: [permissionGuard('monthly-timesheet')] },
    { path: 'leave', component: LeaveComponent, canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('leave')] },
    { path: 'permission', component: PermissionComponent, canActivate: [roleGuard(['Employee','Project Manager']), permissionGuard('permission')] },
    { path: 'attendance', component: AttendanceComponent, canActivate: [permissionGuard('attendance')] },
    { path: 'projects', component: GenericComponent, canActivate: [permissionGuard('projects')], data: { mode: 'projects', title: 'Assigned Projects', section: 'PROJECTS' } },
    { path: 'holidays', component: GenericComponent, canActivate: [permissionGuard('holidays')], data: { mode: 'holidays', title: 'Company Holidays', section: 'CALENDAR' } },
    { path: 'profile', component: ProfileComponent, canActivate: [permissionGuard('profile')] },
    { path: 'pm/dashboard', component: PMDashboardComponent, canActivate: [roleGuard(['Project Manager']), permissionGuard('dashboard')] },
    { path: 'pm/approvals', component: PMDashboardComponent, canActivate: [roleGuard(['Project Manager']), permissionGuard('monthly-timesheet')] },
    { path: 'pm/reports', component: GenericComponent, canActivate: [roleGuard(['Project Manager']), permissionGuard('reports')], data: { mode: 'reports', title: 'Team Reports', section: 'ANALYTICS' } },
    { path: 'hr/dashboard', component: HRDashboardComponent, canActivate: [roleGuard(['HR Admin']), permissionGuard('dashboard')] },
    { path: 'hr/employees', component: EmployeeManagementComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('employees')] },
    { path: 'hr/roles', component: RolePermissionsComponent, canActivate: [roleGuard(['HR Admin']), permissionGuard('settings')] },
    { path: 'hr/departments', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('settings')], data: { mode: 'hr-departments', title: 'Department Management', section: 'ORGANIZATION' } },
    { path: 'hr/projects', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('projects')], data: { mode: 'hr-projects', title: 'Project Management', section: 'PROJECTS' } },
    { path: 'hr/modules', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('modules')], data: { mode: 'modules', title: 'Module Management', section: 'PROJECTS' } },
    { path: 'hr/tasks', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('tasks')], data: { mode: 'tasks', title: 'Task Management', section: 'PROJECTS' } },
    { path: 'hr/timesheets', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('hr-final-approval')], data: { mode: 'hr-timesheets', title: 'Timesheet Approvals', section: 'APPROVALS' } },
    { path: 'hr/leave', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('leave')], data: { mode: 'hr-leave', title: 'Leave Approvals', section: 'APPROVALS' } },
    { path: 'hr/permission', component: GenericComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('permission')], data: { mode: 'hr-permission', title: 'Permission Approvals', section: 'APPROVALS' } },
    { path: 'hr/attendance', component: AttendanceComponent, canActivate: [roleGuard(['HR Admin','Project Manager']), permissionGuard('attendance')] },
    { path: 'reports', component: GenericComponent, canActivate: [permissionGuard('reports')], data: { mode: 'reports', title: 'Reports & Analytics', section: 'ANALYTICS' } },
    { path: 'settings', component: SettingsComponent, canActivate: [roleGuard(['HR Admin']), permissionGuard('settings')] },
  ] },
  { path: '**', component: NotFoundComponent },
];
