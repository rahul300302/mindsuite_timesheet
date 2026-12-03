import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AccessModule, AppData, PermissionAction, Role, Timesheet } from './models';
import { defaultRolePermissions, mergeAccessControl } from './access-control';

type DataKey = keyof AppData;
const DATA_KEYS: DataKey[] = [
  'employees', 'projects', 'modules', 'tasks', 'timesheets', 'leaves', 'permissions',
  'attendance', 'holidays', 'notifications', 'leaveTypes', 'departments', 'settings', 'accessControl',
];

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly legacyKey = 'hrms_corporate_data';
  private readonly schemaKey = 'hrms_corporate_data_schema';
  private readonly partitionPrefix = 'hrms_corporate_data_v2_';
  private readonly schemaVersion = '2';
  readonly ready = signal(false);
  readonly revision = signal(0);
  readonly storageError = signal('');
  value!: AppData;
  private initialization: Promise<AppData> | null = null;

  constructor(private http: HttpClient) {
    this.hydrateLocalData();
    window.addEventListener('storage', event => this.onStorageChange(event));
  }

  private onStorageChange(event: StorageEvent): void {
    if (!event.key) return;
    if (event.key.startsWith(this.partitionPrefix)) {
      const key = event.key.slice(this.partitionPrefix.length) as DataKey;
      if (!DATA_KEYS.includes(key) || !event.newValue || !this.value) return;
      try {
        (this.value as unknown as Record<string, unknown>)[key] = JSON.parse(event.newValue);
        if (key === 'accessControl') this.value.accessControl = mergeAccessControl(this.value.accessControl);
        this.revision.update(version => version + 1);
      } catch {
        this.storageError.set(`Saved ${key} data could not be read from another tab. Your local copy is unchanged.`);
      }
      return;
    }
    // Keep older open tabs and pre-partition app versions from crashing this tab.
    if (event.key === this.legacyKey && event.newValue && this.value) {
      try {
        const legacy = JSON.parse(event.newValue) as AppData;
        if (Array.isArray(legacy.employees)) {
          this.value = { ...this.value, ...legacy, accessControl: mergeAccessControl(legacy.accessControl) };
          this.revision.update(version => version + 1);
        }
      } catch {
        this.storageError.set('A saved data update from another tab could not be read. Your local copy is unchanged.');
      }
    }
  }

  private hydrateLocalData(): void {
    let schema: string | null;
    let legacy: string | null;
    try {
      schema = localStorage.getItem(this.schemaKey);
      if (schema === this.schemaVersion) {
        const restored = {} as AppData;
        for (const key of DATA_KEYS) {
          const raw = localStorage.getItem(this.partitionKey(key));
          if (raw === null) throw new Error(`The saved ${key} partition is missing.`);
          (restored as unknown as Record<string, unknown>)[key] = JSON.parse(raw);
        }
        if (!Array.isArray(restored.employees)) throw new Error('The saved employees data is invalid.');
        restored.accessControl = mergeAccessControl(restored.accessControl);
        this.value = restored;
        this.ready.set(true);
        return;
      }
      legacy = localStorage.getItem(this.legacyKey);
    } catch (error) {
      this.storageError.set(`Saved workspace data could not be loaded: ${this.errorMessage(error)} A recovery backup is available on the sign-in page.`);
      return;
    }

    if (legacy === null) return;
    try {
      const restored = JSON.parse(legacy) as AppData;
      if (!restored || !Array.isArray(restored.employees)) throw new Error('The legacy workspace data is invalid.');
      restored.accessControl = mergeAccessControl(restored.accessControl);
      this.value = restored;
      this.ready.set(true);
      // Keep the original monolithic value as a recovery copy. The schema marker is
      // written last, so an interrupted first migration never hides the old data.
      this.persist(DATA_KEYS);
    } catch (error) {
      this.storageError.set(`Saved workspace data could not be migrated: ${this.errorMessage(error)} The original data has been kept. A recovery backup is available on the sign-in page.`);
    }
  }

  private partitionKey(key: DataKey): string { return `${this.partitionPrefix}${key}`; }
  private errorMessage(error: unknown): string { return error instanceof Error ? error.message : 'Unknown storage error.'; }

  initialize(): Promise<AppData> {
    if (this.ready()) return Promise.resolve(this.value);
    if (this.storageError()) return Promise.reject(new Error(this.storageError()));
    if (this.initialization) return this.initialization;
    this.initialization = firstValueFrom(this.http.get<AppData>('assets/data/app-data.json')).then(data => {
      if (!data || !Array.isArray(data.employees)) throw new Error('The workspace data file is invalid.');
      data.accessControl = mergeAccessControl(data.accessControl);
      this.value = data;
      this.persist(DATA_KEYS);
      this.ready.set(true);
      return this.value;
    }).catch(error => {
      this.initialization = null;
      throw error;
    });
    return this.initialization;
  }

  /** Persist only the collection or setting that changed. Calling without keys is
   * reserved for explicit full imports/resets and first-time schema migration. */
  persist(keys?: readonly DataKey[]): void {
    const selected = keys ?? DATA_KEYS;
    try {
      for (const key of selected) {
        localStorage.setItem(this.partitionKey(key), JSON.stringify(this.value[key]));
      }
      if (localStorage.getItem(this.schemaKey) !== this.schemaVersion) {
        localStorage.setItem(this.schemaKey, this.schemaVersion);
      }
      this.storageError.set('');
    } catch (error) {
      this.storageError.set(`Changes are active in this tab but could not be saved to browser storage: ${this.errorMessage(error)} Export a backup and free browser storage before refreshing.`);
    }
    this.revision.update(version => version + 1);
  }

  can(userId: string, role: Role, module: AccessModule, action: PermissionAction): boolean {
    const employee = this.value.employees.find(candidate => candidate.id === userId);
    if (!employee || employee.status !== 'Active') return false;
    role = employee.role;
    if (role === 'HR Admin') return true;
    if (module === 'hr-final-approval') return false;
    if (role === 'Employee' && module === 'monthly-timesheet' && (action === 'approve' || action === 'reject')) return false;
    const access = this.value.accessControl ?? mergeAccessControl();
    const userPermissions = access.userPermissions[userId]?.[module];
    const allowed = userPermissions ?? access.rolePermissions[role]?.[module] ?? [];
    return allowed.includes(action);
  }

  seedAccessControl() { return { rolePermissions: defaultRolePermissions(), userPermissions: {} } as NonNullable<AppData['accessControl']>; }
  setRolePermission(role: Role, module: AccessModule, action: PermissionAction, enabled: boolean): void {
    if (role === 'HR Admin' || module === 'hr-final-approval' || (role === 'Employee' && module === 'monthly-timesheet' && (action === 'approve' || action === 'reject'))) return;
    this.value.accessControl ??= mergeAccessControl();
    const current = new Set(this.value.accessControl.rolePermissions[role]?.[module] ?? []);
    enabled ? current.add(action) : current.delete(action);
    this.value.accessControl.rolePermissions[role][module] = [...current];
    this.persist(['accessControl']);
  }
  setUserPermission(userId: string, module: AccessModule, action: PermissionAction, enabled: boolean): void {
    this.value.accessControl ??= mergeAccessControl();
    const role = this.value.employees.find(employee => employee.id === userId)?.role ?? 'Employee';
    if (module === 'hr-final-approval' || (role === 'Employee' && module === 'monthly-timesheet' && (action === 'approve' || action === 'reject'))) return;
    const current = new Set(this.value.accessControl.userPermissions[userId]?.[module] ?? this.value.accessControl.rolePermissions[role]?.[module] ?? []);
    enabled ? current.add(action) : current.delete(action);
    this.value.accessControl.userPermissions[userId] ??= {};
    this.value.accessControl.userPermissions[userId][module] = [...current];
    this.persist(['accessControl']);
  }
  clearUserPermission(userId: string, module: AccessModule): void {
    const permissions = this.value.accessControl?.userPermissions[userId];
    if (permissions) { delete permissions[module]; this.persist(['accessControl']); }
  }

  async reset(): Promise<void> {
    const data = await firstValueFrom(this.http.get<AppData>('assets/data/app-data.json'));
    data.accessControl = mergeAccessControl(data.accessControl);
    this.value = data;
    this.persist(DATA_KEYS);
    this.ready.set(true);
  }
  exportJson(): void { this.downloadBackup(JSON.stringify(this.value, null, 2), 'hrms-backup.json'); }
  exportRecoveryBackup(): void {
    const snapshot: Record<string, string | null> = {};
    for (const key of [this.schemaKey, this.legacyKey, ...DATA_KEYS.map(dataKey => this.partitionKey(dataKey))]) {
      try { snapshot[key] = localStorage.getItem(key); } catch { snapshot[key] = null; }
    }
    this.downloadBackup(JSON.stringify(snapshot, null, 2), 'hrms-storage-recovery.json');
  }
  private downloadBackup(contents: string, filename: string): void {
    const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  importJson(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as AppData;
        if (!imported || !Array.isArray(imported.employees)) throw new Error('Invalid backup');
        imported.accessControl = mergeAccessControl(imported.accessControl);
        this.value = imported;
        this.persist(DATA_KEYS);
        this.ready.set(true);
      } catch { alert('Invalid JSON backup. Existing workspace data was not changed.'); }
    };
    reader.readAsText(file);
  }

  add<T extends { id: string }>(key: DataKey, item: T): void {
    (this.value[key] as unknown as T[]).push(item);
    this.persist([key]);
  }
  update<T extends { id: string }>(key: DataKey, item: T): void {
    const records = this.value[key] as unknown as T[];
    const index = records.findIndex(record => record.id === item.id);
    if (index >= 0) { records[index] = item; this.persist([key]); }
  }
  remove(key: DataKey, id: string): void {
    const records = this.value[key] as unknown as { id: string }[];
    const index = records.findIndex(record => record.id === id);
    if (index >= 0) { records.splice(index, 1); this.persist([key]); }
  }
  notify(employeeId: string, title: string, message: string, route: string): void {
    this.value.notifications.unshift({ id: 'n' + Date.now(), employeeId, title, message, read: false, route, createdAt: new Date().toISOString() });
    this.persist(['notifications']);
  }
  markNotificationRead(id: string): void {
    const notification = this.value.notifications.find(item => item.id === id);
    if (notification && !notification.read) { notification.read = true; this.persist(['notifications']); }
  }
  calculateHours(start: string, end: string, breakMinutes: number): number {
    const [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);
    return Math.max(0, (endHour * 60 + endMinute - startHour * 60 - startMinute - breakMinutes) / 60);
  }
  submitTimesheet(ids: string[], employeeId: string): void {
    for (const id of ids) {
      const timesheet = this.value.timesheets.find(item => item.id === id);
      if (timesheet) { timesheet.status = 'PM Pending'; timesheet.submittedAt = new Date().toISOString(); }
    }
    const managerName = this.value.employees.find(employee => employee.id === employeeId)?.projectManager;
    const manager = managerName && this.value.employees.find(employee => employee.name === managerName);
    this.value.notifications.unshift(
      { id: 'n' + Date.now(), employeeId, title: 'Timesheet submitted', message: 'Your timesheet has been submitted for review', read: false, route: '/timesheets/monthly', createdAt: new Date().toISOString() },
      ...(manager ? [{ id: 'n' + (Date.now() + 1), employeeId: manager.id, title: 'Pending timesheet', message: 'A team timesheet is awaiting review', read: false, route: '/pm/approvals', createdAt: new Date().toISOString() }] : []),
    );
    this.persist(['timesheets', 'notifications']);
  }
  pmApproveTimesheet(id: string, comment = ''): void {
    const timesheet = this.value.timesheets.find(item => item.id === id);
    if (!timesheet) return;
    timesheet.status = 'HR Pending'; timesheet.pmComment = comment;
    this.value.notifications.unshift({ id: 'n' + Date.now(), employeeId: timesheet.employeeId, title: 'Timesheet approved', message: 'Your timesheet was approved by the Project Manager', read: false, route: '/timesheets/monthly', createdAt: new Date().toISOString() });
    this.persist(['timesheets', 'notifications']);
  }
  hrApproveTimesheet(id: string, comment = ''): void {
    const timesheet = this.value.timesheets.find(item => item.id === id);
    if (!timesheet || timesheet.status !== 'HR Pending') return;
    timesheet.status = 'HR Approved'; timesheet.hrComment = comment;
    this.value.notifications.unshift({ id: 'n' + Date.now(), employeeId: timesheet.employeeId, title: 'Timesheet approved', message: 'Your monthly entry received final approval', read: false, route: '/timesheets/monthly', createdAt: new Date().toISOString() });
    this.persist(['timesheets', 'notifications']);
  }
  pmRejectTimesheet(id: string, comment: string): void {
    const timesheet = this.value.timesheets.find(item => item.id === id);
    if (!timesheet) return;
    timesheet.status = 'PM Rejected'; timesheet.pmComment = comment;
    this.value.notifications.unshift({ id: 'n' + Date.now(), employeeId: timesheet.employeeId, title: 'Timesheet rejected', message: 'Correction required: ' + comment, read: false, route: '/timesheets/daily', createdAt: new Date().toISOString() });
    this.persist(['timesheets', 'notifications']);
  }
}
