import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IStockOrderDetailItem,
  IStockOrderDetailsResponse,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { StockOrderService } from '@bo/core/services/data';
import { ProductInfo } from '@bo/inventory/components/common-product-info/common-product-info.component';
import { INVENTORY_IDS } from '@bo/inventory/constants/inventory';
import { StockOrderVM } from '@bo/inventory/modals/stock-order-vm';
import { TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { orderBy } from 'lodash-es';
import { finalize } from 'rxjs/operators';
import { ReceiveItemDialogComponent } from '../../components/receive-item-dialog/receive-item-dialog.component';
import { StockItemsTableColumnDef } from '../../components/stock-items-table';
import { BaseStockOrderDetailComponent } from '../base-stock-order-detail.component';

interface StockOrderItem extends IStockOrderDetailItem {
  _receive: number;
}

@Component({
  selector: 'be-receive-purchase-order',
  templateUrl: './receive-purchase-order.component.html',
  styleUrls: ['./receive-purchase-order.component.scss'],
})
export class ReceivePurchaseOrderComponent extends BaseStockOrderDetailComponent
  implements OnInit {
  STOCK_ORDER_STATUS = STOCK_ORDER_STATUS;

  @Input()
  get order(): IStockOrderDetailsResponse {
    return this._order;
  }

  set order(order: IStockOrderDetailsResponse) {
    this._order = order;

    if (!order || !this.stockOrderForm) {
      return;
    }

    this.stockOrderForm.patchValue({
      orderNo: order.order_no,
      name: order.ref,
      deliverDue: new Date(+order.deliver_due),
      fromSiteId: order.from_site_id,
      toSiteId: order.to_site_id,
      status: order.status,
    });

    const items = order.items.map(i => ({
      ...i,
      _receive: 0,
    })) as StockOrderItem[];
    this.stockItems = orderBy(items, 'modified_at', 'desc');
  }

  private _order: IStockOrderDetailsResponse;

  columns: StockItemsTableColumnDef[] = [
    {
      title: 'inventory.received',
      key: 'received',
      defaultShow: true,
      dataType: TABLE_DATA_TYPES.NUMBER,
    },
    {
      title: 'inventory.receive',
      key: '_receive',
      defaultShow: true,
      dataType: TABLE_DATA_TYPES.NUMBER,
    },
  ];
  tableId = INVENTORY_IDS.RECEIVE_PURCHASE_ORDERS;

  stockItems: StockOrderItem[] = [];
  stockOrderForm: FormGroup;

  closing = false;
  partial_closing = false;
  canceling = false;
  receiving = false;
  changingStatus = false;

  currentProduct = {} as ProductInfo;
  stockInfo = {} as IStockOrderDetailItem;
  visibleReceiveItemDialog = false;
  @ViewChild('receiveItemDialogComponent', { static: true }) receiveItemDialogComponent: ReceiveItemDialogComponent;

  constructor(
    private fb: FormBuilder,
    private stockOrderService: StockOrderService,
    private transloco: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    super();
  }

  ngOnInit() {
    this.createOrderInfoForm();
  }

  receive() {
    const invalidReceive = this.stockItems.map(item => item._receive).every((val, i, arr) => val === 0);
    if (invalidReceive) {
      alert(this.transloco.translate('inventory.stock_order.error.invalid_receive'));
      return;
    }

    const isHaveZeroQuantityItem = this.stockItems.map(item => item._receive).some((val, i, arr) => val === 0);
    if (isHaveZeroQuantityItem) {
      const isContinue = confirm(this.transloco.translate('inventory.stock_order.error.item_with_zero_quantity'));
      if (!isContinue) return;
    }

    this.receiving = true;
    this.changingStatus = true;
    this.stockOrderService
      .receivePurchaseOrder({
        id: this.order.id,
        items: this.stockItems.map(item => ({
          product_id: item.product_id,
          quantity: item._receive,
        })).filter(i => i.quantity),
      })
      .pipe(
        finalize(() => {
          this.receiving = false;
          this.changingStatus = false;
        }),
      )
      .subscribe(() => this.fetchOrder());
  }

  close() {
    this.closing = true;
    this.changingStatus = true;
    this.stockOrderService
      .closePurchaseOrder({
        id: this.order.id,
      })
      .pipe(
        finalize(() => {
          this.closing = false;
          this.changingStatus = false;
        }),
      )
      .subscribe(() => this.router.navigate(['..', 'send'], { relativeTo: this.route }));
  }

  cancel() {
    this.canceling = true;
    this.changingStatus = true;
    this.stockOrderService
      .cancelPurchaseOrder({
        id: this.order.id,
      })
      .pipe(
        finalize(() => {
          this.canceling = false;
          this.changingStatus = false;
        }),
      )
      .subscribe(() => this.router.navigate(['..', 'send'], { relativeTo: this.route }));
  }

  // canPartialClose() {
  //   return sumBy(this.order.items, 'received') < sumBy(this.order.items, 'quantity');
  // }
  //
  // partialClose() {
  //   this.partial_closing = true;
  //   this.changingStatus = true;
  //   this.stockOrderService
  //     .partialCloseOrder({
  //       id: this.order.id,
  //     }, STOCK_ORDER_TYPES.PURCHASE)
  //     .pipe(
  //       finalize(() => {
  //         this.partial_closing = false;
  //         this.changingStatus = false;
  //       }),
  //     )
  //     .subscribe(() => this.goToDetails());
  // }

  openReceiveItemDialog(params: { stockItem: any }) {
    const { stockItem } = params;

    this.currentProduct = {} as ProductInfo;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.visibleReceiveItemDialog = true;

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.stockOrderForm.getRawValue().toSiteId,
        products: [stockItem.product_id],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;

        // this.currentProduct = {
        //   product_name: stockInfo.product_name,
        //   product_code: stockInfo.product_code,
        // };
      });
  }

  onOkReceiveItemDialog() {
    // const stockItem = this.stockItems.find(i => i.product_id === this.stockInfo.product_id);
    // if (stockItem.quantity < this.receiveItemDialogComponent.value.quantity + (stockItem.received || 0)) {
    //   alert(this.transloco.translate('error.cant_receive_more_than_sent_items'));
    // } else {
    //   this.visibleReceiveItemDialog = false;
    //   this.editReceiveQuantity({
    //     stockInfo: this.stockInfo,
    //     quantity: this.receiveItemDialogComponent.value.quantity,
    //   });
    // }

  }

  private editReceiveQuantity(params: { stockInfo; quantity }) {
    const foundIndex = this.stockItems.findIndex(
      p => p.product_id === params.stockInfo._product_id,
    );
    const foundItem = this.stockItems[foundIndex];

    this.stockItems[foundIndex] = {
      ...foundItem,
      _receive: params.quantity,
    };

    this.stockItems = [...this.stockItems];
  }

  private createOrderInfoForm() {
    this.stockOrderForm = this.fb.group({
      reference_code: { value: null, disabled: true },
      name: { value: null, disabled: true },
      // deliverDue: { value: null, disabled: true },
      // fromSiteId: { value: null, disabled: true },
      // toSiteId: { value: null, disabled: true },
      status: { value: null, disabled: true },
    } as { [p in keyof StockOrderVM]: any });
  }
}
