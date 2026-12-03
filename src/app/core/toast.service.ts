import { Injectable, signal } from '@angular/core';
@Injectable({providedIn:'root'})
export class ToastService { message=signal(''); show(message:string){this.message.set(message);setTimeout(()=>this.message.set(''),3000)} }