import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AccessModule, AppData, PermissionAction, Role, Timesheet, LeaveRequest, PermissionRequest } from './models';
import { defaultRolePermissions, mergeAccessControl } from './access-control';

@Injectable({providedIn:'root'})
export class DataService {
  private storageKey='hrms_corporate_data';
  private seed:AppData|null=null;
  readonly ready=signal(false);
  readonly revision=signal(0);
  value!:AppData;
  private initialization:Promise<AppData>|null=null;
  constructor(private http:HttpClient){
    this.hydrateLocalData();
    window.addEventListener('storage',event=>{
      if(event.key!==this.storageKey)return;
      if(!event.newValue){this.ready.set(false);return;}
      try{this.value=JSON.parse(event.newValue);this.value.accessControl=mergeAccessControl(this.value.accessControl);this.revision.update(value=>value+1);}catch{/* Ignore incomplete external writes. */}
    });
  }
  private hydrateLocalData(){
    let saved:string|null=null;
    try{saved=localStorage.getItem(this.storageKey);}catch{return;}
    if(!saved)return;
    try{
      const parsed=JSON.parse(saved) as AppData;
      if(!parsed||!Array.isArray(parsed.employees))throw new Error('Invalid saved HRMS data');
      this.value=parsed;
      const needsMigration=!parsed.accessControl;
      this.value.accessControl=mergeAccessControl(parsed.accessControl);
      this.seed=structuredClone(this.value);
      this.ready.set(true);
      if(needsMigration)this.persist();
    }catch{
      try{localStorage.removeItem(this.storageKey);}catch{/* Storage may be disabled by the browser. */}
    }
  }
  initialize():Promise<AppData>{
    if(this.ready())return Promise.resolve(this.value);
    if(this.initialization)return this.initialization;
    this.initialization=firstValueFrom(this.http.get<AppData>('assets/data/app-data.json')).then(data=>{
      this.value=data;
      this.value.accessControl=mergeAccessControl(data.accessControl);
      this.seed=structuredClone(this.value);
      this.persist();
      this.ready.set(true);
      return this.value;
    }).catch(error=>{
      this.initialization=null;
      throw error;
    });
    return this.initialization;
  }
  persist(){ try{localStorage.setItem(this.storageKey,JSON.stringify(this.value));}catch{/* Keep the in-memory app usable if browser storage is unavailable or full. */} this.revision.update(value=>value+1); }
  can(userId:string,role:Role,module:AccessModule,action:PermissionAction):boolean {
    const employee=this.value.employees.find(candidate=>candidate.id===userId);
    if(!employee||employee.status!=='Active')return false;
    role=employee.role;
    if(role==='HR Admin') return true;
    if(module==='hr-final-approval')return false;
    if(role==='Employee'&&module==='monthly-timesheet'&&(action==='approve'||action==='reject'))return false;
    const access=this.value.accessControl ?? mergeAccessControl();
    const userPermissions=access.userPermissions[userId]?.[module];
    const allowed=userPermissions ?? access.rolePermissions[role]?.[module] ?? [];
    return allowed.includes(action);
  }
  seedAccessControl(){return {rolePermissions:defaultRolePermissions(),userPermissions:{}} as NonNullable<AppData['accessControl']>;}
  setRolePermission(role:Role,module:AccessModule,action:PermissionAction,enabled:boolean){
    if(role==='HR Admin'||module==='hr-final-approval'||(role==='Employee'&&module==='monthly-timesheet'&&(action==='approve'||action==='reject'))) return;
    this.value.accessControl ??= mergeAccessControl();
    const current=new Set(this.value.accessControl.rolePermissions[role]?.[module] ?? []);
    enabled?current.add(action):current.delete(action);
    this.value.accessControl.rolePermissions[role][module]=[...current]; this.persist();
  }
  setUserPermission(userId:string,module:AccessModule,action:PermissionAction,enabled:boolean){
    this.value.accessControl ??= mergeAccessControl();
    const role=this.value.employees.find(e=>e.id===userId)?.role ?? 'Employee';
    if(module==='hr-final-approval'||(role==='Employee'&&module==='monthly-timesheet'&&(action==='approve'||action==='reject')))return;
    const current=new Set(this.value.accessControl.userPermissions[userId]?.[module] ?? this.value.accessControl.rolePermissions[role]?.[module] ?? []);
    enabled?current.add(action):current.delete(action);
    this.value.accessControl.userPermissions[userId] ??= {};
    this.value.accessControl.userPermissions[userId][module]=[...current]; this.persist();
  }
  clearUserPermission(userId:string,module:AccessModule){
    const permissions=this.value.accessControl?.userPermissions[userId];
    if(permissions){ delete permissions[module]; this.persist(); }
  }
  reset(){ if(this.seed) this.value=structuredClone(this.seed); else { localStorage.removeItem(this.storageKey); location.reload(); return; } this.persist(); }
  exportJson(){ const blob=new Blob([JSON.stringify(this.value,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='hrms-backup.json'; a.click(); URL.revokeObjectURL(a.href); }
  importJson(file:File){ const reader=new FileReader(); reader.onload=()=>{ try{ this.value=JSON.parse(String(reader.result)); this.persist(); location.reload(); }catch{ alert('Invalid JSON backup'); } }; reader.readAsText(file); }
  add<T extends {id:string}>(key:keyof AppData,item:T){ const arr=(this.value[key] as unknown as T[]); arr.push(item); this.persist(); }
  update<T extends {id:string}>(key:keyof AppData,item:T){ const arr=(this.value[key] as unknown as T[]); const i=arr.findIndex(x=>x.id===item.id); if(i>=0) arr[i]=item; this.persist(); }
  remove(key:keyof AppData,id:string){ const arr=(this.value[key] as unknown as any[]); const i=arr.findIndex((x:any)=>x.id===id); if(i>=0) arr.splice(i,1); this.persist(); }
  notify(employeeId:string,title:string,message:string,route:string){ this.value.notifications.unshift({id:'n'+Date.now(),employeeId,title,message,read:false,route,createdAt:new Date().toISOString()}); this.persist(); }
  calculateHours(start:string,end:string,breakMinutes:number){ const [sh,sm]=start.split(':').map(Number),[eh,em]=end.split(':').map(Number); return Math.max(0,(eh*60+em-sh*60-sm-breakMinutes)/60); }
  submitTimesheet(ids:string[],employeeId:string){ ids.forEach(id=>{ const t=(this.value.timesheets as Timesheet[]).find(x=>x.id===id); if(t){t.status='PM Pending';t.submittedAt=new Date().toISOString();} }); const pm=this.value.employees.find(e=>e.id===employeeId)?.projectManager; this.notify(employeeId,'Timesheet submitted','Your timesheet has been submitted for review','/timesheets/monthly'); if(pm){ const pmUser=this.value.employees.find(e=>e.name===pm); if(pmUser)this.notify(pmUser.id,'Pending timesheet','A team timesheet is awaiting review','/pm/approvals'); } this.persist(); }
  pmApproveTimesheet(id:string,comment=''){ const t=this.value.timesheets.find(x=>x.id===id)!; t.status='HR Pending';t.pmComment=comment;this.persist();this.notify(t.employeeId,'Timesheet approved','Your timesheet was approved by the Project Manager','/timesheets/monthly'); }
  hrApproveTimesheet(id:string,comment=''){ const t=this.value.timesheets.find(x=>x.id===id)!; if(t.status!=='HR Pending') return; t.status='HR Approved';t.hrComment=comment;this.persist();this.notify(t.employeeId,'Timesheet approved','Your monthly entry received final approval','/timesheets/monthly'); }
  pmRejectTimesheet(id:string,comment:string){ const t=this.value.timesheets.find(x=>x.id===id)!;t.status='PM Rejected';t.pmComment=comment;this.persist();this.notify(t.employeeId,'Timesheet rejected','Correction required: '+comment,'/timesheets/daily'); }
}
