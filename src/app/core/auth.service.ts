import { Injectable, signal } from '@angular/core';
import { Employee } from './models';
import { DataService } from './data.service';

@Injectable({providedIn:'root'})
export class AuthService {
  current = signal<Employee|null>(null);
  constructor(private data: DataService) {
    this.current.set(this.restore());
    window.addEventListener('storage',event=>{
      if(event.key==='hrms_session'){this.current.set(this.restore());return;}
      if(event.key==='hrms_corporate_data'&&this.current()){this.current.set(this.restore());}
    });
  }
  private restore(): Employee|null {
    try {
      const saved=JSON.parse(localStorage.getItem('hrms_session') || 'null') as Employee|null;
      if(!saved) return null;
      return this.data.value?.employees.find(employee=>employee.id===saved.id && employee.status==='Active') ?? null;
    } catch { return null; }
  }
  async login(email:string,password:string): Promise<Employee|null> {
    await this.data.initialize();
    const normalizedEmail=email.trim().toLowerCase();
    const demoAccounts:Record<string,Employee['role']>={
      'hr@gmail.com':'HR Admin',
      'pm@gmail.com':'Project Manager',
      'user@gmail.com':'Employee',
    };
    const demoRole=demoAccounts[normalizedEmail];
    const account=this.data.value.employees.find(employee=>employee.email.toLowerCase()===normalizedEmail);
    const user = account
      ? account.password===password&&account.status==='Active' ? account : undefined
      : demoRole&&password==='Mind@123' ? this.data.value.employees.find(employee=>employee.role===demoRole&&employee.status==='Active') : undefined;
    if (!user) return null;
    this.current.set(user); try{localStorage.setItem('hrms_session',JSON.stringify(user));}catch{/* Sign-in remains available when browser storage is blocked. */} return user;
  }
  logout(){ this.current.set(null); try{localStorage.removeItem('hrms_session');}catch{/* The in-memory session is still cleared. */} }
  isLoggedIn(){ const user=this.current(); return !!user && this.data.value.employees.some(employee=>employee.id===user.id && employee.status==='Active'); }
  hasRole(...roles:string[]){ const user=this.current();const saved=user&&this.data.value.employees.find(employee=>employee.id===user.id&&employee.status==='Active');return !!saved&&roles.includes(saved.role); }
}
