import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
export const authGuard:CanActivateFn = () => { const auth=inject(AuthService); const router=inject(Router); return auth.isLoggedIn() || router.createUrlTree(['/login']); };
export const roleGuard=(roles:string[]):CanActivateFn => () => { const auth=inject(AuthService); const router=inject(Router); return auth.hasRole(...roles) || router.createUrlTree(['/']); };
export const defaultRouteGuard:CanActivateFn = () => { const auth=inject(AuthService); const router=inject(Router); const role=auth.current()?.role; const target=role==='Project Manager'?'/pm/dashboard':role==='HR Admin'?'/hr/dashboard':'/employee/dashboard'; return router.createUrlTree([target]); };
