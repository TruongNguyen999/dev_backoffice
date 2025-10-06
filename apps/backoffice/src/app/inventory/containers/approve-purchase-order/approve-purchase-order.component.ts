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
import { STOCK_ORDER_FLOWS } from '@bo/inventory/constants/inventory';
import { StockOrderVM } from '@bo/inventory/modals/stock-order-vm';
import { TranslocoService } from '@ngneat/transloco';
import { orderBy } from 'lodash-es';
import { finalize, takeUntil } from 'rxjs/operators';
import { EditItemRequestDialogComponent } from '../../components/edit-item-request-dialog/edit-item-request-dialog.component';
import { BaseStockOrderDetailComponent } from '../base-stock-order-detail.component';

@Component({
  selector: 'be-approve-purchase-order',
  templateUrl: './approve-purchase-order.component.html',
  styleUrls: ['./approve-purchase-order.component.scss'],
})
export class ApprovePurchaseOrderComponent extends BaseStockOrderDetailComponent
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

    this.stockItems = orderBy(order.items, 'modified_at', 'desc');
  }
  private _order: IStockOrderDetailsResponse;

  get canReject() {
    if (this.order && this.order.flow === STOCK_ORDER_FLOWS.INTERNAL) {
      return this._canDoAtFromSite;
    }
    return false;
  }

  get canApprove() {
    if (this.order && this.order.flow === STOCK_ORDER_FLOWS.INTERNAL) {
      return this._canDoAtFromSite;
    }
    return false;
  }

  changingStatus = false;

  stockItems: IStockOrderDetailItem[] = [];
  stockOrderForm: FormGroup;

  currentProduct = {} as ProductInfo;
  stockInfo = {} as IStockOrderDetailItem;
  visibleEditItemRequestDialog = false;
  @ViewChild('editItemRequestDialogComponent', {static: true}) editItemRequestDialogComponent: EditItemRequestDialogComponent;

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

  approve() {
    this.changingStatus = true;
    this.stockOrderService
      .approvePurchaseOrder({
        id: this.order.id,
        items: this.stockItems.map(item => ({
          // id: item.id,
          // product_id: item.product_id,
          // quantity: item.quantity,
          // supply_price: item.supply_price,
          // save_supply_price: boolToNumber(item.save_supply_price as boolean)
        })),
      }).pipe(finalize(() => this.changingStatus = false))
      .subscribe(() => {
        this.fetchOrder();
        this.router.navigate(['..', 'approve'], { relativeTo: this.route });
      });
  }

  reject() {
    this.changingStatus = true;
    this.stockOrderService
      .rejectPurchaseOrder({
        id: this.order.id,
      }).pipe(finalize(() => this.changingStatus = false))
      .subscribe(() =>  (
        this.router.navigate(['..', 'send'], { relativeTo: this.route })
      ));
  }

  deliver() {
    this.changingStatus = true;
    this.stockOrderService
      .deliverPurchaseOrder({
        id: this.order.id
      }).pipe(finalize(() => this.changingStatus = false))
      .subscribe(() =>  (
        this.router.navigate(['..', 'receive'], { relativeTo: this.route })
      ));
  }

  cancel() {
    this.changingStatus = true;
    this.stockOrderService
      .cancelPurchaseOrder({
        id: this.order.id
      }).pipe(finalize(() => this.changingStatus = false))
      .subscribe(() =>  (
        this.router.navigate(['..', 'send'], { relativeTo: this.route })
      ));
  }

  openEditItemRequestDialog(params: { stockItem: any }) {
    const { stockItem } = params;

    this.visibleEditItemRequestDialog = true;
    this.currentProduct = {} as ProductInfo;
    this.stockInfo = {} as IStockOrderDetailItem;

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.stockOrderForm.getRawValue().toSiteId,
        products: [stockItem.product_id],
      })
      .pipe(takeUntil(this.destroyed$))
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   product_name: stockInfo.product_name,
        //   product_code: stockInfo.product_code,
        //   custom_quantity: stockItem.custom_quantity,
        // };
      });
  }

  onOkEditItemRequestDialog() {
    this.visibleEditItemRequestDialog = false;
    this.editItem({
      stockInfo: this.stockInfo,
      quantity: this.editItemRequestDialogComponent.value.quantity
    });
  }

  private editItem(params: {
    stockInfo: IStockOrderDetailItem;
    quantity: number;
  }) {
    // this.stockItems = this.patchStockItem(
    //   this.stockItems,
    //   params.stockInfo.product_id,
    //   {
    //     custom_quantity: params.custom_quantity,
    //   },
    // );
  }

  private createOrderInfoForm() {
    this.stockOrderForm = this.fb.group({
      reference_code: { value: null, disabled: true },
      name: { value: null, disabled: true },
      status: { value: null, disabled: true },
    } as { [p in keyof StockOrderVM]: any });
  }

  private patchStockItem(
    items: IStockOrderDetailItem[],
    productId: string,
    props: Partial<IStockOrderDetailItem>,
  ) {
    const foundIndex = items.findIndex(p => p.product_id === productId);
    if (foundIndex < 0) {
      return items;
    }

    items = [...items];
    const item = items[foundIndex];
    items[foundIndex] = {
      ...item,
      ...props,
    };

    return items;
  }
}
