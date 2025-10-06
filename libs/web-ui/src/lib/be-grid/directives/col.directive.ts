import { Directive, TemplateRef } from '@angular/core';


@Directive({selector: '[beGridCellTemplate]'})
export class GridCellTemplate {
  constructor(public templateRef: TemplateRef<any>) {}
}

@Directive({selector: '[beGridHeaderTemplate]'})
export class GridHeaderTemplate  {
  constructor(public templateRef: TemplateRef<any>) {}
}
