import { Directive, Input } from '@angular/core';
import { INVENTORY_TRANSACTION_TYPE, STOCK_ORDER_STATUS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beInventoryStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: InventoryStatusDirective
    }
  ]
})
export class InventoryStatusDirective implements ISelectDirective {

  @Input() inventoryOrderType: string;

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$
    .pipe(
      switchMap(lang => this.transloco.selectTranslation(lang)),
      map(trans => {
        // Lọc danh sách status dựa trên inventoryType
        const statuses = this.getStatusesByInventoryType(this.inventoryOrderType);
        return statuses.map(status => ({
          key: status,
          label: trans["stock.order.status." + status]
        }));
      })
    );

  private getStatusesByInventoryType(type: string): string[] {

    switch (type) {
      case 'stock-check':
        return [
          STOCK_ORDER_STATUS.DRAFT,
          STOCK_ORDER_STATUS.PENDING,
          STOCK_ORDER_STATUS.CONFIRMED,
          STOCK_ORDER_STATUS.CANCELLED,
        ];
      case 'purchase_order':
        return [
          STOCK_ORDER_STATUS.DRAFT,
          STOCK_ORDER_STATUS.PENDING,
          STOCK_ORDER_STATUS.CONFIRMED,
          STOCK_ORDER_STATUS.CANCELLED,
        ];
      case 'purchase-requests':
        return [
          STOCK_ORDER_STATUS.DRAFT,
          STOCK_ORDER_STATUS.CONFIRMED,
          STOCK_ORDER_STATUS.CANCELLED,
        ];
      case INVENTORY_TRANSACTION_TYPE.ISSUE:
        return [
          STOCK_ORDER_STATUS.DRAFT,
          STOCK_ORDER_STATUS.PENDING,
          STOCK_ORDER_STATUS.CONFIRMED,
          STOCK_ORDER_STATUS.CANCELLED,
        ];
      default:
        return [
          STOCK_ORDER_STATUS.DRAFT,
          STOCK_ORDER_STATUS.PENDING,
          // STOCK_ORDER_STATUS.CONFIRMED,
          STOCK_ORDER_STATUS.COMPLETED,
          STOCK_ORDER_STATUS.CANCELLED,
        ];
    }
  }
}
