import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/data.service';
import { accessModules, permissionActions } from '../../core/access-control';
import { AccessModule, Employee, PermissionAction, Role } from '../../core/models';
import { ToastService } from '../../core/toast.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<section>
    <div class="title"><div><span>ACCESS CONTROL</span><h1>Roles &amp; Permissions</h1><p>Set role defaults and individual access overrides.</p></div></div>
    <div class="permission-tabs"><button [class.active]="tab==='roles'" (click)="tab='roles'">Role permissions</button><button [class.active]="tab==='people'" (click)="tab='people'">Individual overrides</button></div>
    <ng-container *ngIf="tab==='roles'"><section class="panel permission-panel"><div class="permission-heading"><div><h2>Role permission matrix</h2><p>Changes save immediately. HR administrators always have full access.</p></div><button class="secondary-button" (click)="resetDefaults()">Restore role defaults</button></div>
      <div class="permission-notice"><span>i</span><p>Project Managers can review team timesheets. Only HR can complete final HR approval. People only see modules they are allowed to view.</p></div>
      <div class="permission-matrix-wrap"><table class="permission-matrix role-matrix"><thead><tr><th>Application module</th><th>HR Admin</th><th>Project Manager</th><th>Employee</th></tr></thead><tbody><tr *ngFor="let module of modules"><th><b>{{module.label}}</b><small>{{module.key}}</small></th><td><span class="full-access">Full access</span></td><td *ngFor="let role of editableRoles"><div class="permission-actions"><label *ngFor="let action of actions" [class.locked]="locked(role,module.key,action.key)"><input type="checkbox" [checked]="roleAllowed(role,module.key,action.key)" [disabled]="locked(role,module.key,action.key)" (change)="setRole(role,module.key,action.key,$any($event.target).checked)"><span>{{action.label}}</span></label></div></td></tr></tbody></table></div>
      <div class="permission-footer"><span>Role defaults are overridden by a user-specific setting for that module.</span></div>
    </section></ng-container>
    <ng-container *ngIf="tab==='people'"><section class="panel override-panel"><div class="permission-heading"><div><h2>Person-specific access</h2><p>Individual settings take priority over role defaults for that module.</p></div><select [(ngModel)]="selectedUserId" aria-label="Select employee"><option value="">Choose an employee or project manager</option><option *ngFor="let employee of manageablePeople" [value]="employee.id">{{employee.name}} · {{employee.role}}</option></select></div>
      <div class="override-empty" *ngIf="!selectedUser"><div class="override-empty-icon">↗</div><b>Select a person to manage access</b><span>Choose an employee or project manager from the list above.</span></div>
      <ng-container *ngIf="selectedUser as person"><div class="selected-person"><span class="employee-avatar">{{person.avatar}}</span><div><b>{{person.name}}</b><small>{{person.role}} · {{person.department}}</small></div><span class="employee-status" [class.inactive]="person.status!=='Active'">{{person.status}}</span></div>
        <div class="permission-matrix-wrap"><table class="permission-matrix"><thead><tr><th>Application module</th><th>Effective permissions for {{person.name}}</th><th>Source</th><th></th></tr></thead><tbody><tr *ngFor="let module of modules"><th><b>{{module.label}}</b><small>{{module.key}}</small></th><td><div class="permission-actions"><label *ngFor="let action of actions" [class.locked]="locked(person.role,module.key,action.key)"><input type="checkbox" [checked]="userAllowed(person,module.key,action.key)" [disabled]="locked(person.role,module.key,action.key)" (change)="setUser(person,module.key,action.key,$any($event.target).checked)"><span>{{action.label}}</span></label></div></td><td><span class="source-badge" [class.custom]="hasOverride(person,module.key)">{{hasOverride(person,module.key)?'Custom':'Role default'}}</span></td><td><button *ngIf="hasOverride(person,module.key)" class="reset-override" (click)="resetModule(person,module.key)">Reset</button></td></tr></tbody></table></div>
      </ng-container>
    </section></ng-container>
  </section>`,
})
export class RolePermissionsComponent {
  tab:'roles'|'people'='roles'; selectedUserId=''; modules=accessModules; actions=permissionActions; editableRoles:Role[]=['Project Manager','Employee'];
  constructor(public data:DataService,private toast:ToastService){}
  get manageablePeople(){return this.data.value.employees.filter(person=>person.role!=='HR Admin');}
  get selectedUser():Employee|undefined{return this.manageablePeople.find(person=>person.id===this.selectedUserId);}
  locked(role:Role,module:AccessModule,action:PermissionAction){return role==='HR Admin'||module==='hr-final-approval'||(role==='Employee'&&module==='monthly-timesheet'&&(action==='approve'||action==='reject'));}
  roleAllowed(role:Role,module:AccessModule,action:PermissionAction){return this.data.value.accessControl?.rolePermissions[role]?.[module]?.includes(action)??false;}
  userAllowed(person:Employee,module:AccessModule,action:PermissionAction){return this.data.can(person.id,person.role,module,action);}
  hasOverride(person:Employee,module:AccessModule){return this.data.value.accessControl?.userPermissions[person.id]?.[module]!==undefined;}
  setRole(role:Role,module:AccessModule,action:PermissionAction,enabled:boolean){if(this.locked(role,module,action))return;this.data.setRolePermission(role,module,action,enabled);this.toast.show(`${role} role permissions updated.`);}
  setUser(person:Employee,module:AccessModule,action:PermissionAction,enabled:boolean){if(this.locked(person.role,module,action))return;this.data.setUserPermission(person.id,module,action,enabled);this.toast.show(`Permissions updated for ${person.name}.`);}
  resetModule(person:Employee,module:AccessModule){this.data.clearUserPermission(person.id,module);this.toast.show('This module now follows the role default.');}
  resetDefaults(){if(!window.confirm('Restore the default permissions for Project Managers and Employees?'))return;const defaults=this.data.seedAccessControl();for(const role of this.editableRoles)this.data.value.accessControl!.rolePermissions[role]=defaults.rolePermissions[role];this.data.persist(['accessControl']);this.toast.show('Role defaults restored.');}
}
