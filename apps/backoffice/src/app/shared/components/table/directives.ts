import { Directive, TemplateRef } from '@angular/core';
import { ICellContext } from '@bo/shared/models/table';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: 'ng-template[tableCellDef]',
  exportAs: 'tableCellDef'
})
export class TableCellDirective {
  constructor(private template: TemplateRef<ICellContext>) {}
}
