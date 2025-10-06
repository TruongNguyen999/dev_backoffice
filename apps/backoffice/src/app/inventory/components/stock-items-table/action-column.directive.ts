import { Directive, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[beActionColumn]'
})
export class ActionColumnDirective {

  constructor(public templateRef: TemplateRef<any>) { }

}
