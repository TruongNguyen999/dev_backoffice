import { Component, Input, OnInit } from '@angular/core';
import { StockOrderService } from '@bo/core/services/data';
import { TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { format } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-export-transfer-order',
  templateUrl: './export-transfer-order.component.html',
  styleUrls: ['./export-transfer-order.component.scss'],
})
export class ExportTransferOrderComponent implements OnInit {
  isExporting = false;

  @Input() orderNo: string;
  @Input() stockOrderId: string;

  constructor(
    private transloco: TranslocoService,
    private stockOrderService: StockOrderService,
  ) {}

  ngOnInit() {}

  protected destroyed$ = new Subject();

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onExcelExport() {
    this.isExporting = true;
    const title = `${this.orderNo}-${format(Date.now(), `ddMMyyyy`)}`;
    const meta = {
      title,
      file_name: title,
      sheet_name: title,
    };
    this.stockOrderService
      .exportOrder(this.stockOrderId, {
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols: [
                {
                  header: this.transloco.translate('order_no'),
                  name: 'order_no',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('name'),
                  name: 'ref',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('created_at'),
                  name: 'created_at',
                  type: TABLE_DATA_TYPES.DATE,
                },
                {
                  header: this.transloco.translate('requested_by'),
                  name: 'created_by',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('transfer_from'),
                  name: 'from_site_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('delivery_to'),
                  name: 'to_site_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('status'),
                  name: 'status',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('product_name'),
                  name: 'product_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('product_code'),
                  name: 'product_code',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('variant'),
                  name: 'variant',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('barcode'),
                  name: 'bar_code',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('unit'),
                  name: 'unit',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: 'quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('supply_price'),
                  name: 'supply_price',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('received'),
                  name: 'received',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
              ],
            },
          ],
        },
      })
      .pipe(
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }
}
