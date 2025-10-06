import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { IVoucherDetail } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { VoucherDetailsService } from '../../services/voucher-details.service';

@Component({
  selector: 'be-voucher-detail',
  templateUrl: './voucher-detail.component.html',
  styleUrls: ['./voucher-detail.component.scss'],
  providers: [VoucherDetailsService],
})
export class VoucherDetailComponent implements OnInit, OnDestroy {
  allColumns: ITableColumn[] = [];
  readonly reportId = REPORT_IDS.VOUCHER_DETAIL;

  get voucher(): IVoucherDetail {
    return this.voucherDetailsService.voucher;
  }

  @ViewChild('renderCellTranslate', {static: true}) renderCellTranslate: TemplateRef<ICellContext>;
  @ViewChild('orderDetailTmp', {static: true}) orderDetailTmp: TemplateRef<ICellContext>;
  @ViewChild('customerDetailTmp', {static: true}) customerDetailTmp: TemplateRef<ICellContext>;

  constructor(
    private voucherDetailsService: VoucherDetailsService,
    private header: HeaderService
  ) {}

  ngOnInit() {
    this.header.title = 'voucher_detail';
    this.voucherDetailsService.loadVoucher();
    this.allColumns = this.getAllColumns();
  }
  ngOnDestroy() {
    this.header.title = '';
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'action',
        key: 'action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellTranslate
      },
      {
        title: 'created_at',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true
      },
      {
        title: 'location',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer',
        key: 'customer_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.customerDetailTmp
      },
      {
        title: 'employee',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'sale_no',
        key: 'sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.orderDetailTmp
      },
    ];
  }
}
