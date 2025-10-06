import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IGiftCardDetail } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { GiftCardService } from '@bo/core/services/data/gift-card.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-gift-card-detail',
  templateUrl: './gift-card-detail.component.html',
  styleUrls: ['./gift-card-detail.component.scss']
})
export class GiftCardDetailComponent implements OnInit, OnDestroy {

  allColumns: ITableColumn[] = [];

  SaleDetailUrl = SaleDetailUrl;
  @ViewChild('saleNoTmp', {static: true}) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('actionTmp', {static: true}) actionTmp: TemplateRef<ICellContext>;

  readonly reportId = REPORT_IDS.GIFT_CARD_DETAIL;
  rows: IRowData[] = [];
  summaryInfo: any = {};
  isLoading = false;
  isExporting = false;

  private destroyed$ = new Subject<void>();

  constructor(
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private location: Location,
    private giftCardService: GiftCardService,
    private transloco: TranslocoService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private header: HeaderService,
  ) { }

  ngOnInit() {
    this.header.title = 'gift_card_detail';
    this.allColumns = this.getAllColumns();
    const request = this.buildGiftCardDetailRequest();
    this.isLoading = true;
    this.giftCardService.retrieveDetail(request)
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ _actions, ...rest }) => {
        this.rows = _actions;
        this.summaryInfo = rest;
      })
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  goBack() {
    this.location.back();
  }

  getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'date',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true
      },
      {
        title: 'time',
        key: 'created_time_at',
        propName: 'created_at',
        dataType: TABLE_DATA_TYPES.TIME,
        defaultShow: true
      },
      {
        title: 'action',
        key: 'action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.actionTmp
      },
      {
        title: 'employees',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'order_no',
        key: 'sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.saleNoTmp
      },
      {
        title: 'company',
        key: 'company_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'location',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'amount',
        key: 'amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      }
    ]
  }

  buildGiftCardDetailRequest(): IGiftCardDetail {
    const snapshot = this.activatedRoute.snapshot;
    const id = snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigateByUrl('/dashboard');
      return ;
    }
    return { id };
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildGiftCardDetailRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('gift_card_detail'),
      file_name: this.transloco.translate('gift_card_detail.filename'),
      sheet_name: this.transloco.translate('gift_card_detail.filename')
    };

    this.getColumns().pipe(
      switchMap(({ columns }) => {
        const cols = getColumns(columns, this.allColumns, this.transloco);
        return this.giftCardService.downloadDetail({
          ...request,
          meta: {
            file_name: meta.file_name,
            sheets: [
              {
                tabName: this.transloco.translate('summary.filename'),
                title: this.transloco.translate('summary'),
                cols: [
                  { header: this.transloco.translate('serial_number'), name: '_code', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('added'), name: '_added', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('status'), name: '_status', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('topup'), name: '_topup', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('issuer'), name: '_issuer', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('sold'), name: '_sold', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('location'), name: '_site_name', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('adjusted'), name: '_adjusted', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('date'), name: '_created_at', type: TABLE_DATA_TYPES.DATE },
                  { header: this.transloco.translate('redeemed'), name: '_redeemed', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('expired_date'), name: '_expired_date', type: TABLE_DATA_TYPES.DATE },
                  { header: this.transloco.translate('balance'), name: '_balance', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('employees'), name: '_employee_name', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate(''), name: '', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('customer'), name: '_customer_name', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate(''), name: '', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('customer_code'), name: '_customer_code', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate(''), name: '', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('phone_number'), name: '_customer_phone', type: TABLE_DATA_TYPES.TEXT },
                ]
              },
              {
                tabName: meta.file_name,
                title: meta.title,
                cols: cols.map(col => {
                  if (col.name === 'created_time_at') {
                    return {...col, name: 'created_at'}
                  }
                  return {...col}
                }),
                selector: '_actions'
              }
            ]
          }
        })
      }),
      finalize(() => this.isExporting = false),
      takeUntil(this.destroyed$)
    ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }
}
