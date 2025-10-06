import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  STOCK_CATEGORY_TO_ROUTE_PATH,
  STOCK_STATUS_LABELS,
} from '@bepos/models-v1';
import {
  ICellContext,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'be-stock-childs-table',
  templateUrl: './stock-childs-table.component.html',
  styleUrls: ['./stock-childs-table.component.scss'],
})
export class StockChildsTableComponent implements OnInit, OnChanges {
  @Input() stockChilds: any[] = [];
  @Input() title: string = '';

  @Input() reportId = 'stock_order_childs';
  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderLinkDetail', { static: true })
  renderLinkDetail: TemplateRef<ICellContext>;

  allColumns: ITableColumn[] = [];
  btnDetailLink: string;
  isLoading = false;
  page = 1;

  constructor(private transloco: TranslocoService) {}

  ngOnInit() {
    this.title = this.transloco.translate(
      this.title || 'inventory.list.purchase_receipts',
    );
    this.allColumns = this.getAllColumns();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.allColumns = this.getAllColumns();
  }

  getAllColumns(): any[] {
    return [
      {
        title: 'inventory.orders.list.code',
        key: 'reference_code',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderLinkDetail,
        width: '100px',
      },
      {
        title: 'inventory.orders.list.name',
        key: 'name',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderLinkDetail,
      },
      {
        title: 'suppliers',
        key: 'supplier_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellStatus,
        defaultShow: true,
        width: '100px',
      },
    ];
  }

  getLinkDetail(row): string {
    return `/inventory/${
      STOCK_CATEGORY_TO_ROUTE_PATH[row.transaction_category]
    }/detail/${row.id}`;
  }
  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }
  getStatusName(status): string {
    return STOCK_STATUS_LABELS[status];
  }
}
