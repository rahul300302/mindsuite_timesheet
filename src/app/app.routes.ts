import { Routes } from '@angular/router';
import { authGuard, roleGuard, defaultRouteGuard } from './core/auth.guard';
import { LoginComponent } from './features/auth/login';
import { ShellComponent } from './layout/shell';
import { DashboardComponent } from './features/dashboard/dashboard';
import { PMDashboardComponent } from './features/dashboard/pm';
import { HRDashboardComponent } from './features/dashboard/hr';
import { DailyTimesheetComponent } from './features/timesheet/daily';
import { MonthlyTimesheetComponent } from './features/timesheet/monthly';
import { LeaveComponent } from './features/management/leave';
import { PermissionComponent } from './features/management/permission';
import { ProfileComponent } from './features/management/profile';
import { GenericComponent } from './features/management/generic';
import { AttendanceComponent } from './features/management/attendance';
import { SettingsComponent } from './features/management/settings';
import { NotFoundComponent } from './features/dashboard/not-found';

export const routes: Routes = [
  { path:'login', component:LoginComponent },
  { path:'', component:ShellComponent, canActivate:[authGuard], children:[
    { path:'', pathMatch:'full', canActivate:[defaultRouteGuard], component:DashboardComponent },
    { path:'employee/dashboard', component:DashboardComponent, canActivate:[roleGuard(['Employee'])] },
    { path:'timesheets/daily', component:DailyTimesheetComponent, canActivate:[roleGuard(['Employee'])] },
    { path:'timesheets/monthly', component:MonthlyTimesheetComponent, canActivate:[roleGuard(['Employee'])] },
    { path:'leave', component:LeaveComponent, canActivate:[roleGuard(['Employee'])] },
    { path:'permission', component:PermissionComponent, canActivate:[roleGuard(['Employee'])] },
    { path:'attendance', component:AttendanceComponent, canActivate:[roleGuard(['Employee','HR Admin'])] },
    { path:'projects', component:GenericComponent, data:{mode:'projects',title:'Assigned Projects',section:'PROJECTS'} },
    { path:'holidays', component:GenericComponent, data:{mode:'holidays',title:'Company Holidays',section:'CALENDAR'} },
    { path:'profile', component:ProfileComponent },
    { path:'pm/dashboard', component:PMDashboardComponent, canActivate:[roleGuard(['Project Manager'])] },
    { path:'pm/approvals', component:PMDashboardComponent, canActivate:[roleGuard(['Project Manager'])] },
    { path:'pm/reports', component:GenericComponent, canActivate:[roleGuard(['Project Manager'])], data:{mode:'reports',title:'Team Reports',section:'ANALYTICS'} },
    { path:'hr/dashboard', component:HRDashboardComponent, canActivate:[roleGuard(['HR Admin'])] },
    { path:'hr/employees', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-employees',title:'Employee Management',section:'PEOPLE'} },
    { path:'hr/departments', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-departments',title:'Department Management',section:'ORGANIZATION'} },
    { path:'hr/projects', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-projects',title:'Project Management',section:'PROJECTS'} },
    { path:'hr/timesheets', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-timesheets',title:'Timesheet Approvals',section:'APPROVALS'} },
    { path:'hr/leave', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-leave',title:'Leave Approvals',section:'APPROVALS'} },
    { path:'hr/permission', component:GenericComponent, canActivate:[roleGuard(['HR Admin'])], data:{mode:'hr-permission',title:'Permission Approvals',section:'APPROVALS'} },
    { path:'hr/attendance', component:AttendanceComponent, canActivate:[roleGuard(['HR Admin'])] },
    { path:'reports', component:GenericComponent, canActivate:[roleGuard(['HR Admin','Project Manager'])], data:{mode:'reports',title:'Reports & Analytics',section:'ANALYTICS'} },
    { path:'settings', component:SettingsComponent, canActivate:[roleGuard(['HR Admin'])] }
  ]},
  { path:'**', component:NotFoundComponent }
];
