export type Role = 'Employee' | 'Project Manager' | 'HR Admin';
export interface Employee { id:string; name:string; email:string; password:string; role:Role; department:string; designation:string; reportingManager:string; projectManager?:string; phone:string; location:string; joiningDate:string; status:string; avatar:string; employeeType?:string; profilePicture?:string }
export type AccessModule = 'dashboard'|'daily-timesheet'|'monthly-timesheet'|'hr-final-approval'|'employees'|'projects'|'modules'|'tasks'|'leave'|'permission'|'attendance'|'holidays'|'reports'|'profile'|'settings';
export type PermissionAction = 'view'|'create'|'edit'|'delete'|'submit'|'approve'|'reject'|'export'|'manage';
export type PermissionMap = Partial<Record<AccessModule, PermissionAction[]>>;
export interface AccessControl { rolePermissions:Record<Role,PermissionMap>; userPermissions:Record<string,PermissionMap> }
export interface Project { id:string; name:string; description:string; pmId:string; employeeIds:string[]; status:string; startDate:string; endDate:string }
export interface Module { id:string; projectId:string; name:string; description:string; status:string }
export interface Task { id:string; moduleId:string; title:string; description:string; assignedTo:string; priority:string; startDate:string; dueDate:string; status:string }
export interface Timesheet { id:string; employeeId:string; date:string; projectId:string; moduleId:string; taskId?:string; description:string; category:string; startTime:string; endTime:string; breakMinutes:number; hours:number; billable:boolean; remarks:string; status:string; submittedAt?:string; pmComment?:string; hrComment?:string }
export interface LeaveRequest { id:string; employeeId:string; type:string; fromDate:string; toDate:string; duration:number; dayType:string; reason:string; status:string; pmComment?:string; hrComment?:string }
export interface PermissionRequest { id:string; employeeId:string; date:string; fromTime:string; toTime:string; hours:number; category:string; reason:string; status:string }
export interface Holiday { id:string; name:string; date:string; type:'Government'|'Company'|'Optional'; region:string; mandatory:boolean }
export interface Attendance { id:string; employeeId:string; date:string; checkIn:string; checkOut:string; status:string; breakMinutes:number }
export interface Notification { id:string; employeeId:string; title:string; message:string; read:boolean; route:string; createdAt:string }
export interface AppData { employees:Employee[]; projects:Project[]; modules:Module[]; tasks:Task[]; timesheets:Timesheet[]; leaves:LeaveRequest[]; permissions:PermissionRequest[]; holidays:Holiday[]; attendance:Attendance[]; notifications:Notification[]; leaveTypes:{name:string; entitlement:number}[]; departments:string[]; settings:{standardHours:number; weekOff:string[] }; accessControl?:AccessControl }
