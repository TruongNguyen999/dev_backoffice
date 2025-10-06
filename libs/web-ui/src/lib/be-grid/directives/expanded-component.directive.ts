import { Directive, TemplateRef } from '@angular/core';

@Directive({selector: '[beExpandedComponentTemplate]'})
export class ExpandedComponentTemplate  {
  constructor(public templateRef: TemplateRef<any>) {}
}
