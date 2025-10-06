import { Directive, TemplateRef } from '@angular/core';

@Directive({selector: '[beRepeaterContentTemplate]'})
export class RepeaterContentItemTemplate {
  constructor(public templateRef: TemplateRef<any>) {}
}
