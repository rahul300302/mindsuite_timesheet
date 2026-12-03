import { Component, DestroyRef, effect, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { DataService } from '../core/data.service';
import { employeeNav, pmNav, hrNav } from '../core/role-navigation';
import { PermissionService } from '../core/permission.service';
import { ToastService } from '../core/toast.service';
import { NavigationEnd } from '@angular/router';
import { AccessModule } from '../core/models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `<div class="app-shell" [class.dark]="dark()" [class.nav-open]="collapsed()">
    <aside class="sidebar"><a class="brand" routerLink="/"><span class="brandmark">M</span><span class="brand-name">mindsuite <b>people</b></span></a>
      <div class="workspace-label">WORKSPACE</div><nav class="side-nav"><a *ngFor="let n of filteredNav" [routerLink]="n.route" routerLinkActive="active" (click)="collapsed.set(false)"><span class="nav-icon">{{n.icon.slice(0,1).toUpperCase()}}</span><span>{{n.label}}</span><span class="nav-chevron">›</span></a></nav>
      <div class="sidebar-bottom"><div class="help-card"><span class="help-icon">?</span><b>Need a hand?</b><small>Visit the help center</small></div><button class="logout" (click)="logout()"><span>↪</span> Sign out</button><div class="sidebar-foot">MINDSUITE HRMS <span>·</span> v1.0</div></div>
    </aside><div class="mobile-scrim" (click)="collapsed.set(false)"></div>
    <main class="main-area"><header class="topbar"><button class="menu" (click)="collapsed.set(!collapsed())" aria-label="Toggle menu">☰</button><div class="search"><span>⌕</span><input placeholder="Search your workspace" [value]="searchText" (input)="searchText=$any($event.target).value"></div><div class="topbar-right"><span class="today-label">Thursday, 3 December</span><button class="icon-button" (click)="dark.set(!dark())" title="Toggle theme">◐</button><div class="notification-wrap"><button class="icon-button notification-button" (click)="showNotifications.set(!showNotifications())" title="Notifications">♧<i *ngIf="unread">{{unread}}</i></button><div class="notifications" *ngIf="showNotifications()"><h3>Notifications</h3><button *ngFor="let n of notifications" (click)="openNotification(n)"><b>{{n.title}}</b><span>{{n.message}}</span></button><p *ngIf="!notifications.length">You’re all caught up.</p></div></div><div class="user-chip"><div class="avatar">{{user?.avatar}}</div><div><b>{{user?.name}}</b><small>{{user?.role}}</small></div><span class="user-caret">⌄</span></div></div></header><div *ngIf="data.storageError()" role="status" style="margin:12px 24px;padding:12px 16px;border:1px solid #f2c66d;border-radius:10px;background:#fff9e9;color:#765314">{{data.storageError()}}</div><div class="content"><router-outlet/></div><div class="toast-message" *ngIf="toast.message()">{{toast.message()}}</div></main>
  </div>`,
})
export class ShellComponent {
  dark = signal(false);
  collapsed = signal(false);
  showNotifications = signal(false);
  activePath = signal('');
  searchText = '';
  constructor(public auth: AuthService, public data: DataService, public permissions: PermissionService, public toast: ToastService, private router: Router) {
    this.router.events.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(event=>{if(event instanceof NavigationEnd)this.activePath.set(event.urlAfterRedirects);});
    effect(()=>{
      this.data.revision();
      const path=this.activePath().split('?')[0];
      const module=this.moduleForPath(path);
      if(module&&!this.permissions.can(module,'view'))this.router.navigate(['/access-denied']);
    });
  }
  get user() { return this.auth.current(); }
  get nav() { const role=this.user?.role; return role==='Employee' ? employeeNav() : role==='Project Manager' ? pmNav() : hrNav(); }
  get filteredNav() { const query=this.searchText.trim().toLowerCase(); return this.nav.filter(item=>this.permissions.can(item.module,'view')&&(!query||item.label.toLowerCase().includes(query))); }
  get notifications() { return this.data.ready() ? this.data.value.notifications.filter(n=>n.employeeId===this.user?.id) : []; }
  get unread() { return this.notifications.filter(n=>!n.read).length; }
  private moduleForPath(path:string):AccessModule|undefined {
    if(path==='/access-denied'||path==='/')return;
    if(path.startsWith('/timesheets/daily'))return 'daily-timesheet';
    if(path.startsWith('/hr/timesheets'))return 'hr-final-approval';
    if(path.startsWith('/timesheets/monthly')||path.startsWith('/pm/approvals'))return 'monthly-timesheet';
    if(path.startsWith('/hr/employees'))return 'employees';
    if(path.startsWith('/hr/roles')||path.startsWith('/settings')||path.startsWith('/hr/departments'))return 'settings';
    if(path.startsWith('/hr/modules'))return 'modules';
    if(path.startsWith('/hr/tasks'))return 'tasks';
    if(path.startsWith('/hr/projects')||path==='/projects')return 'projects';
    if(path.startsWith('/hr/leave')||path==='/leave')return 'leave';
    if(path.startsWith('/hr/permission')||path==='/permission')return 'permission';
    if(path.includes('attendance'))return 'attendance';
    if(path==='/holidays')return 'holidays';
    if(path==='/reports'||path.startsWith('/pm/reports'))return 'reports';
    if(path==='/profile')return 'profile';
    if(path.includes('dashboard'))return 'dashboard';
    return;
  }
  logout() { this.auth.logout(); this.router.navigate(['/login']); }
  openNotification(n: any) { this.data.markNotificationRead(n.id); this.showNotifications.set(false); this.router.navigate([n.route]); }
}
