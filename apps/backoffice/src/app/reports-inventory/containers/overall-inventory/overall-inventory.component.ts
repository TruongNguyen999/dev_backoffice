import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IInventoryReportBody } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import {
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-overall-inventory',
  templateUrl: './overall-inventory.component.html',
  styleUrls: ['./overall-inventory.component.scss'],
})
export class OverallInventoryComponent implements OnInit, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  allColumns: ITableColumn[] = this.createInventoryReportColumn();
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.INVENTORY_REPORT;

  filterForm: FormGroup;
  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();
  isOptimisticUpdate = false;
  page = 1;
  pageSize = 10;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
    private employeeService: EmployeeService,
    private header: HeaderService,
  ) {}

  ngOnInit() {
    this.header.title = 'inventory_report';
    this.filterForm = this.fb.group({
      products: null,
      sites: [[]],
      categories: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.isLoading = true;
    this.getReport(this.buildInventoryReportRequest());
  }

  fetchData($event: { page?: number }) {
    this.isLoading = true;
    this.getReport(this.buildInventoryReportRequest(), $event.page);
  }

  getReport(request, page = 1) {
    this.inventoryService
      .getReport<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = this.rowTotal._no_of_rows;
        this.page = page;
      });
  }

  buildInventoryReportRequest(
    value = this.filterForm.value,
  ): IInventoryReportBody {
    const { products, sites, categories, dateRange } = value;

    let dateRangeSelected: { from?: number; to?: number };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      const [startTime, endTime] = dateRange;
      dateRangeSelected = {
        from: +startOfDay(startTime),
        to: +endOfDay(endTime),
      };
    } else {
      dateRangeSelected = {
        from: null,
        to: 2562225455553,
      };
    }

    return {
      ...dateRangeSelected,
      products,
      sites,
      categories: categories ? [categories] : null,
      attributes: null,
      sort_field: 'product_name',
      sort_direction: 'desc',
    } as IInventoryReportBody;
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId =>
        this.employeeService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId,
        ),
      ),
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildInventoryReportRequest(),
      page: 1,
      size: 100000,
    };
    const meta = {
      title: this.transloco.translate('inventory-report'),
      file_name: this.transloco.translate('inventory-report.filename'),
      sheet_name: this.transloco.translate('inventory-report.filename'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(
            columns,
            this.createInventoryReportColumn(),
            this.transloco,
          );

          return this.inventoryService.downloadReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols,
                },
              ],
            },
          });
        }),
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false)),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  createInventoryReportColumn(): ITableColumn[] {
    return [
      {
        title: 'image',
        key: '_image',
        dataType: TABLE_DATA_TYPES.IMAGE,
        // locked: true,
        // defaultShow: true
        // fixed: 'left'
      },
      {
        title: 'product',
        key: '_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        locked: true,
        defaultShow: true,
        // fixed: 'left'
      },
      {
        title: 'product_code',
        key: '_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'sku_barcode',
        key: '_bar_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        locked: true,
        defaultShow: true,
      },
      {
        title: 'unit',
        key: '_unit',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'retail_price',
        key: '_retail_price',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        locked: true,
        defaultShow: true,
      },
      {
        title: 'avg_supply_price',
        key: '_supply_price',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'site',
        key: '_sites',
        dataType: TABLE_DATA_TYPES.TAG,
        width: 220,
      },
      {
        title: 'initial_stock',
        key: '_initial_stock_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'new_stock',
        key: '_new_stock_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'transfer_in',
        key: '_transfer_in_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sale_voided',
        key: '_sale_voided_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'return',
        key: '_return_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold',
        key: '_sold_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'transfer_out',
        key: '_transfer_out_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'internal_use',
        key: '_internal_use_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'damaged',
        key: '_damaged_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'adjustment',
        key: '_adjustment_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'inventory.expired',
        key: '_expired_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'others',
        key: '_others_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'actual_stock',
        key: '_actual_stock_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'final_stock',
        key: '_final_stock_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        locked: true,
        defaultShow: true,
      },
    ];
  }
}
