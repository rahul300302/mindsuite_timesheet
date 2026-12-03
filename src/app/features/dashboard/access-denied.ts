import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `<section class="panel access-denied"><div class="denied-icon">!</div><span class="eyebrow">ACCESS RESTRICTED</span><h1>You don’t have access to this page</h1><p>Your account doesn’t currently have permission to view this area. If you need access, contact your HR administrator.</p><a class="primary" [routerLink]="home">Return to your dashboard</a></section>`,
})
export class AccessDeniedComponent {
  constructor(private auth: AuthService) {}
  get home(){const role=this.auth.current()?.role;return role==='HR Admin'?'/hr/dashboard':role==='Project Manager'?'/pm/dashboard':'/employee/dashboard';}
}
