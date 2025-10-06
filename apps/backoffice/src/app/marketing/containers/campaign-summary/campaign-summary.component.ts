import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CampaignSummary, DISCOUNT_TYPES, MARKETING_CAMPAIGN_TYPES } from '@bepos/models-v1';
import { MarketingService } from '@bo/core/services/data';
import { CAMPAIGN_VOUCHERS } from '@bo/marketing/constants/ids';
import { IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-campaign-summary',
  templateUrl: './campaign-summary.component.html',
  styleUrls: ['./campaign-summary.component.scss']
})
export class CampaignSummaryComponent implements OnInit {
  DISCOUNT_TYPES = DISCOUNT_TYPES;
  MARKETING_CAMPAIGN_TYPES = MARKETING_CAMPAIGN_TYPES;

  summaryInfo: CampaignSummary;

  readonly reportId = CAMPAIGN_VOUCHERS;
  page = 1;
  pageSize = 10;
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  allColumns: ITableColumn[] = [];

  isLoading = false;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  @ViewChild('statusTmpl', { static: true }) statusTmpl: TemplateRef<any>;

  constructor(
    private marketingService: MarketingService,
    private activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.getInfo();
    this.allColumns = this.getAllColumns();
  }

  getInfo() {
    if (this.id) {
      this.isLoading = true;
      forkJoin([
        this.marketingService.getPromotionSummary({ id: this.id }),
        this.marketingService.getPromotionVouchers<IRowData>({
          id: this.id,
          page: this.page,
          limit: this.pageSize
        })
      ]).pipe(
        finalize(() => this.isLoading = false)
      ).subscribe(([summary, { rows, meta }]) => {
        this.summaryInfo = {
          ...summary,
          redeemed_percentage: +summary.redeemed_percentage
        };
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
      });
    }
  }

  getVouchers(page = 1) {
    this.isLoading = true;
    this.marketingService.getPromotionVouchers<IRowData>({
      id: this.id,
      page,
      size: this.pageSize
    }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe(({ rows, meta }) => {
      this.rows = rows;
      this.rowTotal = meta.agg;
      this.numberOfRows = +this.rowTotal.no_of_rows;
    });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'name',
        key: 'full_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'email',
        key: 'email',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer_phone',
        key: 'mobile_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'birthday',
        key: 'dob',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true
      },
      {
        title: 'code',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.statusTmpl,
        defaultShow: true
      },
    ];
  }
}
