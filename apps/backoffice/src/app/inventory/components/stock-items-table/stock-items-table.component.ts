import {
  Component,
  ContentChild,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { IStockOrderDetailItem } from '@bepos/models-v1';
import { ActionColumnDirective } from '@bo/inventory/components/stock-items-table/action-column.directive';
import {
  ICellContext,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export type StockItemsTableColumnDef = ITableColumn<
  string,
  keyof IStockOrderDetailItem
>;

@Component({
  selector: 'be-stock-items-table',
  templateUrl: './stock-items-table.component.html',
  styleUrls: ['./stock-items-table.component.scss'],
})
export class StockItemsTableComponent implements OnInit, OnChanges {
  @ViewChild('productImageTpl', { static: true })
  productImageTpl: TemplateRef<ICellContext>;

  @ViewChild('actionsTpl', { static: true })
  actionsTpl: TemplateRef<ICellContext>;

  @ContentChild(ActionColumnDirective, { static: true })
  tplDirective: ActionColumnDirective;

  @Input() additionalColumns: StockItemsTableColumnDef[] = [];
  @Input() stockItems: IStockOrderDetailItem[] = [];
  @Input() reportId = 'stock_order_products';

  allColumns: ITableColumn[] = [];
  dynamicColumns: ITableColumn[] = [];
  isLoading = false;
  numberOfRows = 0;
  page = 1;
  title = '';

  constructor(private transloco: TranslocoService) {}

  ngOnInit() {
    this.title = this.transloco.translate('product_list.title');
    this.allColumns = this.getAllColumns();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.allColumns = this.getAllColumns();
    this.transloco.langChanges$
      .pipe(
        switchMap(lang => this.transloco.selectTranslation(lang)),
        switchMap(trans => {
          this.dynamicColumns = [
            ...this.additionalColumns.map(c => ({
              ...c,
              meta: { isDynamic: true },
              title: trans[c.title],
            })),
            ...(!!this.tplDirective
              ? [
                  {
                    title: trans['action'],
                    key: '_actions',
                    defaultShow: true,
                    locked: true,
                    dataType: TABLE_DATA_TYPES.TEMPLATE,
                    templateRef: this.actionsTpl,
                  },
                ]
              : []),
          ];
          return of(null);
        }),
      )
      .subscribe(() => {});
  }

  getAllColumns(): StockItemsTableColumnDef[] {
    return [
      {
        title: 'inventory.purchase.product_code',
        key: 'product_code',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'inventory.purchase.product_name',
        key: 'product_name',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
        maxWidth: '300px',
      },
      {
        title: 'attributes',
        key: 'attributes',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'unit',
        key: 'unit',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      // {
      //   title: 'inventory.purchase.request_quantity',
      //   key: 'request_quantity',
      //   defaultShow: true,
      //   dataType: TABLE_DATA_TYPES.NUMBER,
      // },
      // {
      //   title: 'inventory.supply_price',
      //   key: 'cost_price',
      //   defaultShow: true,
      //   dataType: TABLE_DATA_TYPES.CURRENCY,
      // }
    ];
  }
}
