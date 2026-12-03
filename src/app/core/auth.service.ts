import { Injectable, signal } from '@angular/core';
import { Employee } from './models';
import { DataService } from './data.service';

@Injectable({providedIn:'root'})
export class AuthService {
  current = signal<Employee|null>(this.restore());
  constructor(private data: DataService) {}
  private restore(): Employee|null {
    try {
      const saved=JSON.parse(localStorage.getItem('hrms_session') || 'null') as Employee|null;
      if(!saved) return null;
      return this.data.value?.employees.find(employee=>employee.id===saved.id && employee.status==='Active') ?? null;
    } catch { return null; }
  }
  login(email:string,password:string): Employee|null {
    const normalizedEmail=email.trim().toLowerCase();
    const demoAccounts:Record<string,Employee['role']>={
      'hr@gmail.com':'HR Admin',
      'pm@gmail.com':'Project Manager',
      'user@gmail.com':'Employee',
    };
    const demoRole=demoAccounts[normalizedEmail];
    const user = demoRole
      ? password==='Mind@123' ? this.data.value.employees.find(e=>e.role===demoRole && e.status==='Active') : undefined
      : this.data.value.employees.find(e => e.email.toLowerCase()===normalizedEmail && e.password===password && e.status==='Active');
    if (!user) return null;
    this.current.set(user); localStorage.setItem('hrms_session',JSON.stringify(user)); return user;
  }
  logout(){ this.current.set(null); localStorage.removeItem('hrms_session'); }
  isLoggedIn(){ const user=this.current(); return !!user && this.data.value.employees.some(employee=>employee.id===user.id && employee.status==='Active'); }
  hasRole(...roles:string[]){ return !!this.current() && roles.includes(this.current()!.role); }
}
