import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth.service';
import { DataService } from '../../core/data.service';
import { PermissionService } from '../../core/permission.service';
import { ToastService } from '../../core/toast.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `<section><div class="title"><div><span>PROJECT MANAGEMENT</span><h1>Team Dashboard</h1><p>Review your team’s submissions and keep work moving.</p></div></div>
    <div class="cards"><article *ngFor="let c of cards"><small>{{c.label}}</small><strong>{{c.value}}</strong><em>{{c.note}}</em></article></div>
    <section class="panel"><div class="head"><div><h2>Timesheet approval queue</h2><p>Only assigned team members appear here.</p></div><button *ngIf="permissions.can('reports','export')" (click)="exportCsv()">Export CSV</button></div><div class="table"><table><thead><tr><th>Employee</th><th>Project</th><th>Date</th><th>Hours</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr *ngFor="let t of pending"><td><b>{{employee(t.employeeId)?.name}}</b></td><td>{{project(t.projectId)?.name}}</td><td>{{t.date}}</td><td>{{t.hours}}h</td><td><span [class]="badge(t.status)">{{t.status}}</span></td><td><button *ngIf="permissions.can('monthly-timesheet','approve')" class="ok" (click)="approve(t.id)">Approve</button> <button *ngIf="permissions.can('monthly-timesheet','reject')" class="reject" (click)="reject(t.id)">Reject</button></td></tr></tbody></table><div class="empty" *ngIf="!pending.length">Your team has no timesheets waiting for review.</div></div></section>
  </section>`
})
export class PMDashboardComponent {
  constructor(public auth:AuthService,public data:DataService,public permissions:PermissionService,private toast:ToastService){}
  get team(){const name=this.auth.current()?.name;return this.data.value.employees.filter(employee=>employee.status==='Active'&&employee.projectManager===name);}
  get pending(){const teamIds=new Set(this.team.map(employee=>employee.id));return this.data.value.timesheets.filter(timesheet=>teamIds.has(timesheet.employeeId)&&(timesheet.status==='PM Pending'||timesheet.status==='PM Rejected'));}
  get cards(){return [{label:'Team members',value:this.team.length,note:'Active team'},{label:'Pending approvals',value:this.pending.length,note:'Needs action'},{label:'Approved',value:this.data.value.timesheets.filter(timesheet=>this.team.some(employee=>employee.id===timesheet.employeeId)&&(timesheet.status==='PM Approved'||timesheet.status==='HR Pending'||timesheet.status==='HR Approved')).length,note:'Team submissions'},{label:'Team hours',value:`${this.teamHours}h`,note:'Submitted total'}];}
  get teamHours(){const ids=new Set(this.team.map(employee=>employee.id));return this.data.value.timesheets.filter(timesheet=>ids.has(timesheet.employeeId)).reduce((hours,timesheet)=>hours+timesheet.hours,0);}
  employee(id:string){return this.data.value.employees.find(employee=>employee.id===id);}
  project(id:string){return this.data.value.projects.find(project=>project.id===id);}
  badge(status:string){return status==='PM Rejected'?'rejected':'pending';}
  approve(id:string){if(!this.permissions.can('monthly-timesheet','approve'))return;const item=this.pending.find(timesheet=>timesheet.id===id);if(!item||item.employeeId===this.auth.current()?.id)return;this.data.pmApproveTimesheet(id,'Approved after review');this.toast.show('Timesheet approved and sent to HR for final review.');}
  reject(id:string){if(!this.permissions.can('monthly-timesheet','reject'))return;const item=this.pending.find(timesheet=>timesheet.id===id);if(!item||item.employeeId===this.auth.current()?.id)return;const comment=window.prompt('Rejection reason (required):')?.trim();if(comment){this.data.pmRejectTimesheet(id,comment);this.toast.show('Timesheet returned to the employee for correction.');}}
  exportCsv(){if(!this.permissions.can('reports','export'))return;const rows=['Employee,Project,Date,Hours,Status',...this.pending.map(timesheet=>`${this.employee(timesheet.employeeId)?.name},${this.project(timesheet.projectId)?.name},${timesheet.date},${timesheet.hours},${timesheet.status}`)];const anchor=document.createElement('a');anchor.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));anchor.download='team-timesheets.csv';anchor.click();URL.revokeObjectURL(anchor.href);}
}
