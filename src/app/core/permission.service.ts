import { Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { DataService } from './data.service';
import { AccessModule, PermissionAction } from './models';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  constructor(private auth: AuthService, private data: DataService) {}
  can(module: AccessModule, action: PermissionAction = 'view'): boolean {
    this.data.revision();
    const user=this.auth.current();
    return !!user && user.status==='Active' && this.data.can(user.id,user.role,module,action);
  }
  canUser(userId: string, role: 'Employee'|'Project Manager'|'HR Admin', module: AccessModule, action: PermissionAction): boolean {
    this.data.revision();
    return this.data.can(userId,role,module,action);
  }
}
