import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { DataService } from '../../core/data.service';
import { accessModules, permissionActions } from '../../core/access-control';
import { AccessModule, Employee, PermissionAction, Role } from '../../core/models';
import { ToastService } from '../../core/toast.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<section>
    <div class="title"><div><span>ACCESS CONTROL</span><h1>Roles &amp; Permissions</h1><p>Manage role defaults and individual access overrides.</p></div></div>
    <div class="permission-tabs"><button [class.active]="tab==='roles'" (click)="tab='roles'">Role permissions</button><button [class.active]="tab==='people'" (click)="tab='people'">Individual overrides</button></div>
    <ng-container *ngIf="tab==='roles'"><section class="panel permission-panel"><div class="permission-heading"><div><h2>Default role access</h2><p>These rules apply to everyone in the selected role unless a person has an override.</p></div><div class="role-switch"><button [class.active]="role==='Employee'" (click)="role='Employee'">Employee</button><button [class.active]="role==='Project Manager'" (click)="role='Project Manager'">Project Manager</button><span class="hr-lock">HR Admin <b>Full access</b></span></div></div>
      <div class="permission-notice"><span>i</span><p>HR administrators always retain full access. Project Managers cannot receive final HR approval permissions.</p></div>
      <div class="permission-matrix-wrap"><table class="permission-matrix"><thead><tr><th>Application module</th><th>Permissions for {{role}}</th></tr></thead><tbody><tr *ngFor="let module of modules"><th><b>{{module.label}}</b><small>{{module.key}}</small></th><td><div class="permission-actions"><label *ngFor="let action of actions" [class.locked]="role==='Project Manager'&&module.key==='monthly-timesheet'&&action.key==='manage'"><input type="checkbox" [checked]="roleAllowed(module.key,action.key)" [disabled]="locked(role,module.key,action.key)" (change)="setRole(module.key,action.key,$any($event.target).checked)"><span>{{action.label}}</span></label></div></td></tr></tbody></table></div>
      <div class="permission-footer"><span>Changes save immediately and apply to the next protected action.</span><button class="secondary-button" (click)="resetRole()">Restore default permissions</button></div>
    </section></ng-container>
    <ng-container *ngIf="tab==='people'"><section class="panel override-panel"><div class="permission-heading"><div><h2>Person-specific access</h2><p>Overrides take priority over role defaults and can grant or restrict individual module actions.</p></div><select [(ngModel)]="selectedUserId" aria-label="Select employee"><option value="">Choose an employee or project manager</option><option *ngFor="let employee of manageablePeople" [value]="employee.id">{{employee.name}} · {{employee.role}}</option></select></div>
      <div class="override-empty" *ngIf="!selectedUser"><div class="override-empty-icon">↗</div><b>Select a person to manage access</b><span>Choose an employee or project manager from the list above.</span></div>
      <ng-container *ngIf="selectedUser as person"><div class="selected-person"><span class="employee-avatar">{{person.avatar}}</span><div><b>{{person.name}}</b><small>{{person.role}} · {{person.department}}</small></div><span class="employee-status" [class.inactive]="person.status!=='Active'">{{person.status}}</span></div>
        <div class="permission-matrix-wrap"><table class="permission-matrix"><thead><tr><th>Application module</th><th>Effective permissions for {{person.name}}</th><th>Source</th><th></th></tr></thead><tbody><tr *ngFor="let module of modules"><th><b>{{module.label}}</b><small>{{module.key}}</small></th><td><div class="permission-actions"><label *ngFor="let action of actions" [class.locked]="person.role==='Project Manager'&&module.key==='monthly-timesheet'&&action.key==='approve'"><input type="checkbox" [checked]="userAllowed(person,module.key,action.key)" [disabled]="locked(person.role,module.key,action.key)" (change)="setUser(person,module.key,action.key,$any($event.target).checked)"><span>{{action.label}}</span></label></div></td><td><span class="source-badge" [class.custom]="hasOverride(person,module.key)">{{hasOverride(person,module.key)?'Custom':'Role default'}}</span></td><td><button *ngIf="hasOverride(person,module.key)" class="reset-override" (click)="resetModule(person,module.key)">Reset</button></td></tr></tbody></table></div>
      </ng-container>
    </section></ng-container>
  </section>`,
})
export class RolePermissionsComponent {
  tab:'roles'|'people'='roles'; role:Role='Employee'; selectedUserId=''; modules=accessModules; actions=permissionActions;
  constructor(public data:DataService,private auth:AuthService,private toast:ToastService){}
  get manageablePeople(){return this.data.value.employees.filter(person=>person.role!=='HR Admin');}
  get selectedUser():Employee|undefined{return this.manageablePeople.find(person=>person.id===this.selectedUserId);}
  locked(role:Role,module:AccessModule,action:PermissionAction){return role==='HR Admin'||(role==='Project Manager'&&action==='approve'&&module==='employees');}
  roleAllowed(module:AccessModule,action:PermissionAction){return this.data.value.accessControl?.rolePermissions[this.role]?.[module]?.includes(action)??false;}
  userAllowed(person:Employee,module:AccessModule,action:PermissionAction){return this.data.can(person.id,person.role,module,action);}
  hasOverride(person:Employee,module:AccessModule){return this.data.value.accessControl?.userPermissions[person.id]?.[module]!==undefined;}
  setRole(module:AccessModule,action:PermissionAction,enabled:boolean){if(this.locked(this.role,module,action))return;this.data.setRolePermission(this.role,module,action,enabled);this.toast.show('Role permissions updated.');}
  setUser(person:Employee,module:AccessModule,action:PermissionAction,enabled:boolean){if(this.locked(person.role,module,action))return;this.data.setUserPermission(person.id,module,action,enabled);this.toast.show(`Permissions updated for ${person.name}.`);}
  resetModule(person:Employee,module:AccessModule){this.data.clearUserPermission(person.id,module);this.toast.show('This module now follows the role default.');}
  resetRole(){if(!window.confirm(`Restore the default permissions for ${this.role}?`))return;const defaults=this.data.seedAccessControl();this.data.value.accessControl!.rolePermissions[this.role]=defaults.rolePermissions[this.role];this.data.persist();this.toast.show('Default role permissions restored.');}
}
