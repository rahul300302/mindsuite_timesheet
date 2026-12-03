import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { DataService } from '../../core/data.service';
import { CommonModule } from '@angular/common';

@Component({standalone:true,imports:[FormsModule,CommonModule],template:`<main class="login-page"><section class="login-art"><div class="login-brand"><span class="brandmark">M</span><span>mindsuite <b>people</b></span></div><div class="art-copy"><span class="eyebrow">PEOPLE. WORK. IN HARMONY.</span><h1>Better work<br>starts with<br><em>people first.</em></h1><p>A thoughtful workspace for your people operations, time and growth.</p><div class="art-stats"><div><b>2,400+</b><span>people supported</span></div><div><b>98.6%</b><span>on-time payroll</span></div></div></div><div class="art-foot">A calmer way to manage work.</div></section><section class="login-main"><div class="login-card"><div class="mobile-brand"><span class="brandmark">M</span><b>mindsuite</b></div><span class="eyebrow">WELCOME BACK</span><h2>Sign in to your workspace</h2><p class="login-intro">Enter your work email and password to continue.</p><div class="login-error" *ngIf="data.storageError()">{{data.storageError()}} <button type="button" (click)="data.exportRecoveryBackup()">Download recovery backup</button></div><form (ngSubmit)="login()"><label for="email">Work email</label><input id="email" [(ngModel)]="email" name="email" type="email" placeholder="you@company.com" autocomplete="username" required><label for="password">Password</label><input id="password" [(ngModel)]="password" name="password" type="password" placeholder="Enter your password" autocomplete="current-password" required><div class="login-error" *ngIf="error">{{error}}</div><button class="sign-in" [disabled]="!email||!password||busy">{{busy?'Signing in':'Sign in'}} <span>→</span></button></form><div class="demo-title"><span>QUICK DEMO ACCESS</span><i></i></div><div class="demo-list"><button (click)="fill('user@gmail.com')"><span class="demo-avatar employee">ES</span><span><b>Employee</b><small>user@gmail.com</small></span><span class="demo-arrow">↗</span></button><button (click)="fill('pm@gmail.com')"><span class="demo-avatar manager">PM</span><span><b>Project Manager</b><small>pm@gmail.com</small></span><span class="demo-arrow">↗</span></button><button (click)="fill('hr@gmail.com')"><span class="demo-avatar hr">HR</span><span><b>HR administrator</b><small>hr@gmail.com</small></span><span class="demo-arrow">↗</span></button></div><div class="login-security">Protected workspace <span>·</span> Secure sign in</div></div></section></main>`})
export class LoginComponent {
  email=''; password=''; error=''; busy=false;
  constructor(private auth:AuthService,private router:Router,public data:DataService){}
  fill(email:string){this.email=email;this.password='Mind@123';this.error='';}
  async login(){
    if(this.busy)return;
    this.busy=true;this.error='';
    try{
      const user=await this.auth.login(this.email,this.password);
      if(!user){this.error='We couldn?t sign you in. Check your email and password.';return;}
      const target=user.role==='Employee'?'/employee/dashboard':user.role==='Project Manager'?'/pm/dashboard':'/hr/dashboard';
      await this.router.navigate([target]);
    }catch{
      this.error='Workspace data could not be loaded. Check your connection and try again.';
    }finally{this.busy=false;}
  }
}
