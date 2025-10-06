import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IStockInfoOfProduct,
  IStockOrderDetailItem,
  IStockOrderDetailsResponse,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { AppContext } from '@bo/core/services/app-context.service';
import { StockOrderService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { AddItemDialogComponent } from '@bo/inventory/components/add-item-dialog/add-item-dialog.component';
import { ProductInfo } from '@bo/inventory/components/common-product-info/common-product-info.component';
import { EditItemDialogComponent } from '@bo/inventory/components/edit-item-dialog/edit-item-dialog.component';
import { BaseStockOrderDetailComponent } from '@bo/inventory/containers/base-stock-order-detail.component';
import { boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { orderBy, without } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-adjustment-order-detail',
  templateUrl: './adjustment-order-detail.component.html',
  styleUrls: ['./adjustment-order-detail.component.scss'],
})
export class AdjustmentOrderDetailComponent extends BaseStockOrderDetailComponent implements OnInit, OnDestroy {
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;

  badgeColors = {
    [STOCK_ORDER_STATUS.DRAFT]: 'badge-secondary',
    [STOCK_ORDER_STATUS.SENT]: 'badge-info',
    [STOCK_ORDER_STATUS.APPROVED]: 'badge-success',
    [STOCK_ORDER_STATUS.RECEIVING]: 'badge-success',
    [STOCK_ORDER_STATUS.REJECTED]: 'badge-danger',
    [STOCK_ORDER_STATUS.CANCEL]: 'badge-danger',
    [STOCK_ORDER_STATUS.CLOSED]: 'badge-dark',
    [STOCK_ORDER_STATUS.PARTIAL_CLOSED]: 'badge-dark',
    [STOCK_ORDER_STATUS.DELIVERED]: 'badge-success',
  };

  reportId = 'adjustment-order-products';
  adjustmentForm: FormGroup;

  isOwner = false;
  isAdmin = false;
  isDraft: boolean;
  isLoading = false;
  isSyncing = false;

  stockItems: IStockOrderDetailItem[] = [];

  currentProduct = {} as ProductInfo;
  stockInfo = {} as IStockInfoOfProduct;
  pageIndex = 1;

  visibleAddItem = false;
  @ViewChild('addItemDialogComponent', { static: true }) addItemDialogComponent: AddItemDialogComponent;
  visibleEditItem = false;
  @ViewChild('editItemDialogComponent', { static: true }) editItemDialogComponent: EditItemDialogComponent;
  visibleDeleteItem = false;

  get order(): IStockOrderDetailsResponse {
    return this._order;
  }

  set order(order: IStockOrderDetailsResponse) {
    this._order = order;

    if (!order || !this.adjustmentForm) {
      return;
    }

    const isDraft = order.status === STOCK_ORDER_STATUS.DRAFT;
    this.isDraft = isDraft;
    this.isSyncing = !order.sync_completed;

    this.adjustmentForm.patchValue({
      orderNo: order.order_no,
      name: order.ref,
      toSiteId: order.to_site_id,
      status: order.status,
    });

    if (!isDraft) {
      this.adjustmentForm.get('name').disable();
    }

    this.stockItems = orderBy(order.items, 'modified_at', 'desc');
    this.appContext.employeeId$.subscribe(id => {
      this.isOwner = order.created_by === id;
    });
  }

  private _order: IStockOrderDetailsResponse;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private stockOrderService: StockOrderService,
    private router: Router,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private headerService: HeaderService,
  ) {
    super();
  }

  ngOnInit() {
    this.headerService.title = 'inventory.adjustment_order_detail';
    this.adjustmentForm = this.fb.group({
      orderNo: [{
        value: 'AO-12312321',
        disabled: true,
      }],
      name: [{
        value: null,
        disabled: true,
      }],
      toSiteId: [{
        value: null,
        disabled: true,
      }],
      status: null,
    });
  }

  ngOnDestroy() {
    super.ngOnDestroy();
    this.headerService.title = '';
  }

  delete() {
    this.stockOrderService.deleteAdjustmentOrder({ id: this.stockOrderId }).subscribe({
      next: () => {
        this.message.success(
          this.transloco.translate('delete_success'),
        );
        this.router.navigate(['/inventory/adjustment-orders']);
      },
      error: () => {
        this.message.error(
          this.transloco.translate('delete_failed'),
        );
      },
    });
  }

  confirm() {
    this.isLoading = true;
    this.stockOrderService.confirmAdjustmentOrder({
      id: this.stockOrderId, items: this.stockItems.map(item => ({
        id: item.id,
        product_id: item.product_id,
        // quantity: item.quantity,
        // supply_price: item.supply_price,
        // save_supply_price: boolToNumber(item.save_supply_price as boolean),
        // action: item.action,
      })),
    }).pipe(
      finalize(() => this.isLoading = true),
    ).subscribe({
      next: () => {
        this.message.success(
          this.transloco.translate('update_success'),
        );
        this.router.navigateByUrl('/inventory/adjustment-orders');

      },
      error: () => {
        this.message.error(
          this.transloco.translate('update_failed'),
        );
      },
    });
  }

  onOkAddItemDialog() {
    this.visibleAddItem = false;
    const quantity = this.addItemDialogComponent.value.quantity;
    const saveSupplyPrice = this.addItemDialogComponent.value.saveSupplyPrice;
    const action = this.addItemDialogComponent.value.action;
    const supplyPrice = this.addItemDialogComponent.value.supplyPrice;
    this.addItem({
      stockInfo: this.stockInfo,
      quantity,
      saveSupplyPrice,
      action,
      supplyPrice,
    });
  }

  openEditItemDialog(params: { stockItem: any }) {
    const { stockItem } = params;

    this.visibleEditItem = true;
    this.stockInfo = {} as IStockInfoOfProduct;
    this.currentProduct = {} as ProductInfo;

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.adjustmentForm.getRawValue().toSiteId,
        products: [stockItem.product_id],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   name: stockInfo._product_name,
        //   barcode: stockInfo._bar_code,
        //   quantity: stockItem.quantity,
        //   supplyPrice: stockItem.supply_price,
        // };
      });
  }

  onOkEditItemDialog() {
    this.visibleEditItem = false;
    const quantity = this.editItemDialogComponent.value.quantity;
    const action = this.editItemDialogComponent.value.action;
    this.editItem({
      stockInfo: this.stockInfo,
      quantity: quantity,
      supplyPrice: +this.editItemDialogComponent.value.supplyPrice,
      saveSupplyPrice: Boolean(this.editItemDialogComponent.value.saveSupplyPrice),
      action: action,
    });
  }

  openDeleteItemDialog(params: { stockItem: any }) {
    this.visibleDeleteItem = true;
    this.stockInfo = {} as IStockInfoOfProduct;
    this.stockInfo = params.stockItem;
  }

  onOkDeleteItemDialog() {
    this.visibleDeleteItem = false;
    this.deleteItem({ stockItem: this.stockInfo });
  }

  private editItem(params: {
    stockInfo: IStockInfoOfProduct;
    quantity: number;
    supplyPrice: number;
    saveSupplyPrice?: boolean;
    action: string;
  }) {
    const { stockInfo, quantity, supplyPrice, saveSupplyPrice, action } = params;
    const foundIndex = this.stockItems.findIndex(p => p.product_id === stockInfo._product_id);
    const foundItem = this.stockItems[foundIndex];

    // this.stockItems[foundIndex] = {
    //   ...foundItem,
    //   quantity,
    //   supply_price: supplyPrice,
    //   save_supply_price: saveSupplyPrice ? 1 : 0,
    //   action: action,
    // };

    this.stockItems = [...this.stockItems];
  }

  private deleteItem(params: { stockItem }) {
    this.stockItems = without(this.stockItems, params.stockItem);
  }

  openAddItemDialog(productId: string) {
    this.visibleAddItem = true;
    this.stockInfo = {} as IStockInfoOfProduct;
    this.currentProduct = {} as ProductInfo;
    this.addItemDialogComponent.value = { quantity: 1 };

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.adjustmentForm.getRawValue().toSiteId,
        products: [productId],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   name: stockInfo._product_name,
        //   barcode: stockInfo._bar_code,
        //   supplyPrice: +stockInfo._supply_price,
        // };
      });
  }


  private addItem(params: { stockInfo: IStockInfoOfProduct; quantity: number; saveSupplyPrice?: boolean, action: string, supplyPrice: number }) {
    const { stockInfo, quantity, saveSupplyPrice, action, supplyPrice } = params;

    // const foundProduct = this.stockItems.find(p => p.product_id === stockInfo._product_id);

    // const nextQuantity = foundProduct
    //   ? foundProduct.quantity + quantity
    //   : quantity;


    // const newStockItem: IStockOrderDetailItem = {
    //   product_id: stockInfo._product_id,
    //   product_name: stockInfo._product_name,
    //   image_url: stockInfo._image_url,
    //   variant: stockInfo._variant,
    //   bar_code: stockInfo._bar_code,
    //   unit: stockInfo._unit,
    //   supply_price: supplyPrice,
    //   stock_on_hand: +stockInfo._stock_on_hand,
    //   allocated: +stockInfo._allocated,
    //   available: +stockInfo._available,
    //   quantity: nextQuantity,
    //   save_supply_price: (saveSupplyPrice || stockInfo._save_supply_price) ? 1 : 0,
    //   action,
    // };

    // let stockItems = this.stockItems;
    // if (foundProduct) {
    //   stockItems = this.stockItems.filter(p => p.product_id !== newStockItem.product_id);
    // }

    // if ([newStockItem].concat(stockItems).length <= 500) {
    //   this.stockItems = [newStockItem].concat(stockItems);
    // } else {
    //   alert(`You can't add more than 500 items!`);
    // }
  }
}
