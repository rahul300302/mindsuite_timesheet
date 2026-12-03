import { Directive, effect, inject, Input, signal, TemplateRef, ViewContainerRef } from '@angular/core';
import { AccessModule, PermissionAction } from './models';
import { PermissionService } from './permission.service';

@Directive({ selector: '[appCan]', standalone: true })
export class PermissionDirective {
  private rule=signal('');
  private visible=false;
  private template=inject(TemplateRef<unknown>);
  private container=inject(ViewContainerRef);
  private permissions=inject(PermissionService);
  constructor(){
    effect(()=>{
      const [module,action]=this.rule().split(':');
      const allowed=!!module && this.permissions.can(module as AccessModule,(action||'view') as PermissionAction);
      if(allowed&&!this.visible){this.container.createEmbeddedView(this.template);this.visible=true;}
      else if(!allowed&&this.visible){this.container.clear();this.visible=false;}
    });
  }
  @Input() set appCan(value:string){this.rule.set(value);}
}
