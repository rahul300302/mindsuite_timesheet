import { AccessControl, AccessModule, PermissionAction, PermissionMap, Role } from './models';

export const accessModules: { key: AccessModule; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'daily-timesheet', label: 'Daily Timesheet' },
  { key: 'monthly-timesheet', label: 'Monthly Timesheet' },
  { key: 'hr-final-approval', label: 'Final HR Approval' },
  { key: 'employees', label: 'Employee Management' },
  { key: 'projects', label: 'Project Management' },
  { key: 'modules', label: 'Module Management' },
  { key: 'tasks', label: 'Task Management' },
  { key: 'leave', label: 'Leave Management' },
  { key: 'permission', label: 'Permission Management' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'holidays', label: 'Company Holidays' },
  { key: 'reports', label: 'Reports' },
  { key: 'profile', label: 'Profile' },
  { key: 'settings', label: 'Settings' },
];

export const permissionActions: { key: PermissionAction; label: string }[] = [
  { key: 'view', label: 'View' }, { key: 'create', label: 'Create' }, { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' }, { key: 'submit', label: 'Submit' }, { key: 'approve', label: 'Approve' },
  { key: 'reject', label: 'Reject' }, { key: 'export', label: 'Export' }, { key: 'manage', label: 'Manage' },
];

const allActions = permissionActions.map(action => action.key);
const grants = (...entries: [AccessModule, PermissionAction[]][]): PermissionMap => Object.fromEntries(entries);

export function defaultRolePermissions(): AccessControl['rolePermissions'] {
  return {
    'HR Admin': Object.fromEntries(accessModules.map(module => [module.key, [...allActions]])),
    'Project Manager': grants(
      ['dashboard', ['view']], ['monthly-timesheet', ['view', 'approve', 'reject']],
      ['projects', ['view']], ['reports', ['view', 'export']], ['profile', ['view', 'edit']],
    ),
    Employee: grants(
      ['dashboard', ['view']], ['daily-timesheet', ['view', 'create', 'edit', 'delete', 'submit']],
      ['monthly-timesheet', ['view']], ['projects', ['view']], ['leave', ['view', 'create', 'edit', 'delete', 'submit']],
      ['permission', ['view', 'create', 'edit', 'delete', 'submit']], ['attendance', ['view']],
      ['holidays', ['view']], ['profile', ['view', 'edit']],
    ),
  };
}

export function mergeAccessControl(saved?: Partial<AccessControl>): AccessControl {
  const defaults = defaultRolePermissions();
  const rolePermissions = { ...defaults } as AccessControl['rolePermissions'];
  for (const role of Object.keys(defaults) as Role[]) {
    rolePermissions[role] = { ...defaults[role], ...(saved?.rolePermissions?.[role] ?? {}) };
  }
  return { rolePermissions, userPermissions: saved?.userPermissions ?? {} };
}
