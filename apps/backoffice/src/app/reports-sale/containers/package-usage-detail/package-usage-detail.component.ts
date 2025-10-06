import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PackageItemUnlimitedQtyStr } from '@bepos/models-v1';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, IRouterState } from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { PackageService } from '@bo/core/services/data/package.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-package-usage-detail',
  templateUrl: './package-usage-detail.component.html',
  styleUrls: ['./package-usage-detail.component.scss']
})
export class PackageUsageDetailComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, OnDestroy {
  PackageItemUnlimitedQtyStr = PackageItemUnlimitedQtyStr;

  parentColumns: ITableColumn[] = [
    {
      title: 'service',
      key: 'name',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'product_code',
      key: 'product_code',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'type',
      key: 'type',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
    {
      title: 'status',
      key: 'status',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
    {
      title: 'used',
      key: 'total_redeemed',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
  ];
  childColumns: ITableColumn[] = [
    {
      title: 'date_time',
      key: 'redeemed_at',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true
    },
    {
      title: 'location',
      key: 'redeemed_at_site',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'action',
      key: 'action',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
    {
      title: 'sale_no',
      key: 'sale_no',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
    {
      title: 'employees',
      key: 'redeemed_by_employee',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'quantity',
      key: 'redeemed_quantity',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
  ];

  readonly reportId = REPORT_IDS.PACKAGE_USAGE_DETAIL;
  rows: INestedNodeData[] = [];
  rowTotal: IRowData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;

  packageInfo = {
    name: '',
    redeemed: null,
    quantity: null,
    status: null,
    expired_date: null,
  };

  package_id = '';

  private destroyed$ = new Subject<void>();

  @ViewChild('renderCellTranslate', { static: true })
  renderCellTranslate: TemplateRef<any>;
  @ViewChild('renderCellUsed', { static: true }) renderCellUsed: TemplateRef<any>;
  @ViewChild('renderCellSaleNo', { static: true })
  renderCellSaleNo: TemplateRef<any>;

  constructor(
    private appCtx: AppContext,
    private employeeService: EmployeeService,
    location: Location,
    private packageService: PackageService,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    private header: HeaderService,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'package_usage_detail';
    this.parentColumns = this.parentColumns.map(col => {
      if (col.key === 'type' || col.key === 'status') {
        return {
          ...col,
          templateRef: this.renderCellTranslate
        };
      } else if (col.key === 'total_redeemed') {
        return {
          ...col,
          templateRef: this.renderCellUsed
        };
      }
      return { ...col };
    });

    this.childColumns = this.childColumns.map(col => {
      if (col.key === 'action') {
        return {
          ...col,
          templateRef: this.renderCellTranslate
        };
      } else if (col.key === 'sale_no') {
        return {
          ...col,
          templateRef: this.renderCellSaleNo
        };
      }
      return { ...col };
    });
  }

  brAfterParseLocation({ paramMap }: IRouterState): void {
    const request = this.buildPackageUsageDetailRequest(paramMap);
    this.isLoading = true;
    this.packageService
      .retrievePackageDetail(request)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe(
        ({
           _id,
           _items,
           _name,
           _quantity,
           _redeemed,
           _status,
           _expired_date
         }) => {
          if (_items) {
            this.rows = _items.map(i => {
              const { redeems, ...rest } = i;
              return {
                children: redeems,
                rowData: rest
              };
            });
          }

          this.numberOfRows = this.rows.length;
          this.packageInfo = {
            name: _name,
            quantity: _quantity,
            redeemed: _redeemed,
            status: _status,
            expired_date: _expired_date
          };
        }
      );
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  buildPackageUsageDetailRequest(paramMap: ParamMap) {
    const id = paramMap.get('id');
    if (!id) {
      return this.router.navigateByUrl('/reports/sale/package-usage');
    }
    this.package_id = id;
    return { package_id: id };
  }

  onExcelExport() {
    this.isExporting = true;
    this.packageService
      .downloadPackageUsageDetail({
        package_id: this.package_id,
        page: 1,
        size: 100000,
        meta: {
          file_name: this.transloco.translate('package_usage_detail.file_name'),
          sheets: [
            {
              tabName: this.transloco.translate(
                'package_usage_summary.file_name'
              ),
              title: this.transloco.translate('package_usage_summary'),
              cols: [
                {
                  header: this.transloco.translate('package'),
                  name: '_name',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('status'),
                  name: '_status',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('used'),
                  name: '_redeemed',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: '_quantity',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('expired_date'),
                  name: '_expired_date',
                  type: TABLE_DATA_TYPES.DATETIME
                }
              ]
            },
            {
              tabName: this.transloco.translate(
                'package_usage_detail.file_name'
              ),
              title: this.transloco.translate('package_usage_detail'),
              cols: [
                {
                  header: `${this.transloco.translate(
                    'service'
                  )}/${this.transloco.translate('product')}`,
                  name: 'name',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('product_code'),
                  name: 'product_code',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('type'),
                  name: 'type',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('status'),
                  name: 'status',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('used'),
                  name: 'total_redeemed',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: 'quantity',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('action'),
                  name: 'action',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('order_no'),
                  name: 'sale_no',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('redeemed'),
                  name: 'redeemed_quantity',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('date_time'),
                  name: 'redeemed_at',
                  type: TABLE_DATA_TYPES.DATETIME
                },
                {
                  header: this.transloco.translate('location'),
                  name: 'redeemed_at_site',
                  type: TABLE_DATA_TYPES.TEXT
                },
                {
                  header: this.transloco.translate('employees'),
                  name: 'redeemed_by_employee',
                  type: TABLE_DATA_TYPES.TEXT
                }
              ],
              children: { key: 'redeems' },
              selector: '_items'
            }
          ]
        }
      })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false))
      )
      .subscribe(blob =>
        saveAs(
          blob,
          `${this.transloco.translate('package_usage_detail.file_name')}.xlsx`
        )
      );
  }
}
