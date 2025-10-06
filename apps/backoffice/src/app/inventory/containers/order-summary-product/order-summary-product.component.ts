import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { STOCK_STATUS_LABELS } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { ProductService } from '@bo/core/services/data';
import { OrderService } from '@bo/core/services/data/order.service';
import { HeaderService } from '@bo/core/services/header.service';
import { IExportMetadata } from '@bo/shared/report-state-management/base-report';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { NgForage } from 'ngforage';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'be-order-summary-product',
  templateUrl: './order-summary-product.component.html',
  styleUrls: ['./order-summary-product.component.scss'],
})
export class OrderSummaryByProductComponent implements OnInit, OnDestroy {
  readonly reportId = 'order-summary';
  isLoading = false;
  totalRows: number = 0;
  page: number = 0;
  limit: number = 100;

  product_id: string = '';
  product_code: string = '';
  product_name: string = '';

  gridDataSet: any[];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    protected appContext: AppContext,
    private header: HeaderService,
    private orderService: OrderService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    private ngf: NgForage,
  ) {}

  ngOnInit() {
    this.header.title = 'inventory.order.summary_order_product';
    this.product_id = this.route.snapshot.paramMap.get('productId');
    console.log('this.product_id=', this.product_id);
    if (this.product_id && this.product_id != '') {
      this.search();
      const key = `product_${this.product_id}`;
      if (!(this.product_code && this.product_name)) {
        this.ngf.getItem<any>(key).then(data => {
          if (data) {
            this.product_name = data.product_name;
            this.product_code = data.product_code;
          } else {
            // fallback nếu không tìm thấy
            this.product_name = 'Unknown';
            this.product_code = 'N/A';
          }
        });
      }
    } else {
    }
  }

  getParams(): any {
    return {
      product_id: this.product_id,
      page: this.page,
      limit: this.limit,
    };
  }
  search() {
    let request = this.getParams();
    request.product_id = this.product_id;
    request.ui_mode = 'backoffice';
    this.orderService.getReportOrderByProduct(request).subscribe(res => {
      if (res && res['error'] === 0 && isNonEmptyData(res['data'])) {
        this.gridDataSet = res['data'] || [];
        const meta = res['meta'] || {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
        };
        this.page = meta.page;
        this.limit = meta.limit;
        this.totalRows = meta.total;
      } else if (res && res['msg']) {
        this.message.warning(this.transloco.translate(res['msg']));
      }
    });
  }

  onPageChange(newpage: number) {
    this.page = newpage;
    this.search();
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }
  getStatusName(status): string {
    return STOCK_STATUS_LABELS[status];
  }

  backOrderSummary() {
    this.router.navigateByUrl(`/inventory/order-summary`);
  }
}
