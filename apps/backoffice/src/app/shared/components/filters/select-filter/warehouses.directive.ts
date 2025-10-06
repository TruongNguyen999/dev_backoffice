import { Directive } from '@angular/core';
import { InventoryService } from '@bo/core/services/data';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beWarehouses]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: WarehousesDirective,
    },
  ],
})
export class WarehousesDirective implements ISelectDirective {
  constructor(private inventoryService: InventoryService) { }

  options$: Observable<
    { key: string; label: string }[]
  > = this.inventoryService.getWarehouses({page: 1, limit: 10000}).pipe(
    map(res => {
      const data = res.data.warehouses || [];
      return data.map(i => ({ key: i['id'], label: i['name'] + " (chi nhánh: " + i['site_name']+ ")" }));
    }),
    startWith([]),
  );
}
