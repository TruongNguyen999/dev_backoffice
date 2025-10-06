import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild, } from '@angular/core';
import { VOUCHER_STATUS, VOUCHER_TYPES } from '@bepos/models-v1';
import { ICellContext, IRowData, ITableColumn } from '@bo/shared/models/table';
import {
  allDiscountActiveColumns,
  allDiscountRedeemedColumns,
  allServiceActiveColumns,
  allServiceRedeemedColumns,
  allVoucherActiveColumns,
  allVoucherRedeemedColumns,
} from '../../constants/columns';
import { REPORT_IDS } from '../../constants/report-ids';

@Component({
  selector: 'be-voucher-history-table',
  templateUrl: './voucher-history-table.component.html',
  styleUrls: ['./voucher-history-table.component.scss'],
})
export class VoucherHistoryTableComponent implements OnInit {
  @ViewChild('renderCellTranslate', { static: true }) renderCellTranslate: TemplateRef<ICellContext>;
  @ViewChild('discountTypeTmp', { static: true }) discountTypeTmp: TemplateRef<ICellContext>;
  @ViewChild('orderDetailTmp', { static: true }) orderDetailTmp: TemplateRef<ICellContext>;
  @ViewChild('customerDetailTmp', { static: true }) customerDetailTmp: TemplateRef<ICellContext>;
  @ViewChild('customerRedeemedDetailTmp', { static: true }) customerRedeemedDetailTmp: TemplateRef<ICellContext>;
  @ViewChild('codeTmp', { static: true }) codeTmp: TemplateRef<ICellContext>;

  constructor() {}

  REPORT_IDS = REPORT_IDS;

  VOUCHER_TYPES = VOUCHER_TYPES;
  VOUCHER_STATUS = VOUCHER_STATUS;

  @Input() type: VOUCHER_TYPES;
  @Input() status: VOUCHER_STATUS;
  @Input() expired: boolean | null = false;
  @Input() isLoading = false;
  @Input() rows: IRowData[] = [];
  @Input() rowTotal: IRowData;
  @Input() numberOfRows = 0;
  @Input() pageSize = 0;
  @Input() page = 1;
  @Output() fetchData = new EventEmitter<{ page?: number }>();

  allDiscountActiveColumns: ITableColumn[] = [];
  allServiceActiveColumns: ITableColumn[] = [];
  allVoucherActiveColumns: ITableColumn[] = [];
  allDiscountRedeemedColumns: ITableColumn[] = [];
  allServiceRedeemedColumns: ITableColumn[] = [];
  allVoucherRedeemedColumns: ITableColumn[] = [];

  ngOnInit() {
    this.allDiscountActiveColumns = this.getAllDiscountActiveColumns();
    this.allServiceActiveColumns = this.getAllServiceActiveColumns();
    this.allVoucherActiveColumns = this.getAllVoucherActiveColumns();
    this.allDiscountRedeemedColumns = this.getAllDiscountRedeemedColumns();
    this.allServiceRedeemedColumns = this.getAllServiceRedeemedColumns();
    this.allVoucherRedeemedColumns = this.getAllVoucherRedeemedColumns();
  }

  goToPage(event: { page?: number }) {
    this.fetchData.emit(event);
  }

  private getAllDiscountActiveColumns(): ITableColumn[] {
    return allDiscountActiveColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_source') {
        return { ...col, templateRef: this.renderCellTranslate };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      } else if (col.key === '_discount_type') {
        return { ...col, templateRef: this.discountTypeTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      }
      return { ...col };
    });
  }

  private getAllDiscountRedeemedColumns(): ITableColumn[] {
    return allDiscountRedeemedColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_source') {
        return { ...col, templateRef: this.renderCellTranslate };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      } else if (col.key === '_discount_type') {
        return { ...col, templateRef: this.discountTypeTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      } else if (col.key === '_redeemed_customer_name') {
        return { ...col, templateRef: this.customerRedeemedDetailTmp };
      }
      return { ...col };
    });
  }

  private getAllServiceActiveColumns(): ITableColumn[] {
    return allServiceActiveColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      }
      return { ...col };
    });
  }

  private getAllServiceRedeemedColumns(): ITableColumn[] {
    return allServiceRedeemedColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      }
      return { ...col };
    });
  }

  private getAllVoucherActiveColumns(): ITableColumn[] {
    return allVoucherActiveColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      }
      return { ...col };
    });
  }

  private getAllVoucherRedeemedColumns(): ITableColumn[] {
    return allVoucherRedeemedColumns.map(col => {
      if (col.key === '_code') {
        return { ...col, templateRef: this.codeTmp };
      } else if (col.key === '_customer_name') {
        return { ...col, templateRef: this.customerDetailTmp };
      } else if (col.key === '_sale_no') {
        return { ...col, templateRef: this.orderDetailTmp };
      }
      return { ...col };
    });
  }
}
