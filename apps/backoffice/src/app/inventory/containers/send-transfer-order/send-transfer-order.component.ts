import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IStockOrderDetailItem,
  IStockOrderDetailsResponse,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { StockOrderService } from '@bo/core/services/data';
import { AddItemDialogComponent } from '@bo/inventory/components/add-item-dialog/add-item-dialog.component';
import { ProductInfo } from '@bo/inventory/components/common-product-info/common-product-info.component';
import { EditItemDialogComponent } from '@bo/inventory/components/edit-item-dialog/edit-item-dialog.component';
import { StockItemsTableColumnDef } from '@bo/inventory/components/stock-items-table';
import {
  STOCK_ORDER_TYPES,
} from '@bo/inventory/constants/inventory';
import { BaseStockOrderDetailComponent } from '@bo/inventory/containers/base-stock-order-detail.component';
import { StockOrderForm } from '@bo/inventory/modals/stock-order-vm';
import { TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { get, orderBy, without } from 'lodash-es';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-send-transfer-order',
  templateUrl: './send-transfer-order.component.html',
  styleUrls: ['./send-transfer-order.component.scss'],
})
export class SendTransferOrderComponent extends BaseStockOrderDetailComponent
  implements OnInit {
  STOCK_ORDER_STATUS = STOCK_ORDER_STATUS;
  STOCK_ORDER_TYPES = STOCK_ORDER_TYPES;

  @Input()
  get order(): IStockOrderDetailsResponse {
    return this._order;
  }
  set order(order: IStockOrderDetailsResponse) {
    this._order = order;

    if (!order || !this.stockOrderForm) {
      return;
    }

    const isDraft = order.status === STOCK_ORDER_STATUS.DRAFT;
    this.isDraft = isDraft;

    this.stockOrderForm.patchValue({
      orderNo: order.order_no,
      name: order.ref,
      deliverDue: new Date(+order.deliver_due),
      fromSiteId: order.from_site_id,
      toSiteId: order.to_site_id,
      status: order.status,
    });

    if (!isDraft) {
      this.stockOrderForm.get('name').disable();
    }

    this.stockItems = orderBy(order.items, 'modified_at', 'desc');
    this.appContext.employeeId$.subscribe(id => {
      this.isOwner = order.created_by === id;
    });
  }
  private _order: IStockOrderDetailsResponse;

  stockItems: IStockOrderDetailItem[] = [];
  stockOrderForm: FormGroup;

  isAdmin = false;
  isOwner = false;
  isDraft: boolean;


  sending = false;
  deleting = false;

  canceling = false;
  delivering = false;

  stockInfo = {} as IStockOrderDetailItem;
  currentProduct = {} as ProductInfo;
  visibleAddItem = false;
  @ViewChild('addItemDialogComponent', { static: true })
  addItemDialogComponent: AddItemDialogComponent;
  visibleEditItem = false;
  @ViewChild('editItemDialogComponent', { static: true })
  editItemDialogComponent: EditItemDialogComponent;
  visibleDeleteItem = false;

  columns: StockItemsTableColumnDef[] = [
    {
      title: 'inventory.received',
      key: 'received',
      defaultShow: true,
      dataType: TABLE_DATA_TYPES.NUMBER,
    },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private transloco: TranslocoService,
    private stockOrderService: StockOrderService,
    private appContext: AppContext,
  ) {
    super();
  }

  ngOnInit() {
    this.appContext.user$.subscribe(user => {
      this.isAdmin = get(user, 'role') === 'owner' || user.is_admin;
    });
    this.createOrderInfoForm();
  }

  openAddItemDialog(productId: string) {
    this.visibleAddItem = true;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.currentProduct = {} as ProductInfo;
    this.addItemDialogComponent.value = { quantity: 1 };

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.stockOrderForm.getRawValue().fromSiteId,
        products: [productId],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   product_name: stockInfo.product_name,
        //   product_code: stockInfo.product_code,
        // };
      });
  }

  onOkAddItemDialog() {
    this.visibleAddItem = false;
    const quantity = this.addItemDialogComponent.value.quantity;
    const supplyPrice = this.addItemDialogComponent.value.supplyPrice;
    const saveSupplyPrice = this.addItemDialogComponent.value.saveSupplyPrice;
    // if (quantity <= +this.stockInfo._available) {
    //   this.addItem({
    //     stockInfo: this.stockInfo,
    //     quantity,
    //     supplyPrice,
    //     saveSupplyPrice,
    //   });
    // } else {
    //   alert(this.transloco.translate('inventory.stock_order.error.not_enough'));
    // }
  }

  openEditItemDialog(params: { stockItem: any }) {
    const { stockItem } = params;

    this.visibleEditItem = true;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.currentProduct = {} as ProductInfo;

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.stockOrderForm.getRawValue().fromSiteId,
        products: [stockItem.product_id],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   product_name: stockInfo.product_name,
        //   product_code: stockInfo.product_code,
        //   custom_quantity: stockItem.custom_quantity,
        //   cost_price: stockItem.cost_price,
        // };
      });
  }

  onOkEditItemDialog() {
    this.visibleEditItem = false;
    const quantity = this.editItemDialogComponent.value.quantity;
    // if (quantity <= +this.stockInfo._available) {
    //   this.editItem({
    //     stockInfo: this.stockInfo,
    //     quantity: this.editItemDialogComponent.value.quantity,
    //     supplyPrice: +this.editItemDialogComponent.value.supplyPrice,
    //     saveSupplyPrice: Boolean(
    //       this.editItemDialogComponent.value.saveSupplyPrice,
    //     ),
    //   });
    // } else {
    //   alert(this.transloco.translate('inventory.stock_order.error.not_enough'));
    // }
  }

  openDeleteItemDialog(params: { stockItem: any }) {
    this.visibleDeleteItem = true;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.stockInfo = params.stockItem;
  }

  onOkDeleteItemDialog() {
    this.visibleDeleteItem = false;
    this.deleteItem({ stockItem: this.stockInfo });
  }

  deleteOrder() {
    this.deleting = true;
    this.stockOrderService
      .deleteTransferOrder({
        id: this._order.id,
      })
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe(() =>
        this.router.navigate(['/inventory/transfer-order-requests'], {
          relativeTo: this.route,
        }),
      );
  }

  sendOrder() {
    this.sending = true;
    this.stockOrderService
      .sendTransferOrder({
        id: this._order.id,
        // from_site_id: this._order.from_site_id,
        // ref: this.stockOrderForm.value.name,
        // deliver_due: +this._order.deliver_due,
        items: this.stockItems.map(item => ({
          id: item.product_id,
          product_id: item.product_id,
          custom_quantity: item.custom_quantity,
          cost_price: item.cost_price,
          discount: item.discount,
        })),
      })
      .pipe(finalize(() => (this.sending = false)))
      .subscribe(() => this.fetchOrder());
  }

  cancelOrder() {
    this.canceling = true;
    this.stockOrderService
      .cancelTransferOrder({
        id: this._order.id,
      })
      .pipe(finalize(() => (this.canceling = false)))
      .subscribe(() =>
        this.router.navigate(['..'], { relativeTo: this.route }),
      );
  }

 

  deliverOrder() {
    this.delivering = true;
    this.stockOrderService
      .deliverTransferOrder({
        id: this._order.id,
      })
      .pipe(finalize(() => (this.delivering = false)))
      .subscribe(() =>
        this.router.navigate(['..', 'receive'], { relativeTo: this.route }),
      );
  }

  private addItem(params: {
    stockInfo: IStockOrderDetailItem;
    quantity: number;
    supplyPrice?: number;
    saveSupplyPrice?: boolean;
  }) {
    const { stockInfo, quantity, supplyPrice, saveSupplyPrice } = params;

    const foundProduct = this.stockItems.find(
      p => p.product_id === stockInfo.product_id,
    );

    const nextQuantity = foundProduct
      ? foundProduct.custom_quantity + quantity
      : quantity;

    const newSupplyPrice = foundProduct
      ? +foundProduct.cost_price
      : supplyPrice || +stockInfo.cost_price;

    const newStockItem: IStockOrderDetailItem = {
      product_id: stockInfo.product_id,
      product_name: stockInfo.product_name,
      product_code: stockInfo.product_code,
      type: stockInfo.type,
      note: stockInfo.note,
      unit: stockInfo.unit,
      custom_quantity: stockInfo.custom_quantity,
      cost_price: stockInfo.cost_price,
      discount: stockInfo.discount,
        vat: stockInfo.vat
    };

    let stockItems = this.stockItems;
    if (foundProduct) {
      stockItems = this.stockItems.filter(
        p => p.product_id !== newStockItem.product_id,
      );
    }

    if ([newStockItem].concat(stockItems).length <= 500) {
      this.stockItems = [newStockItem].concat(stockItems);
    } else {
      alert(`You can't add more than 500 items!`);
    }
  }

  private editItem(params: {
    stockInfo: IStockOrderDetailItem;
    quantity: number;
    supplyPrice: number;
    saveSupplyPrice?: boolean;
  }) {
    const { stockInfo, quantity, supplyPrice, saveSupplyPrice } = params;
    const foundIndex = this.stockItems.findIndex(
      p => p.product_id === stockInfo.product_id,
    );
    const foundItem = this.stockItems[foundIndex];

    this.stockItems[foundIndex] = {
      ...foundItem,
      // custom_quantity,
      cost_price: supplyPrice,
    };

    this.stockItems = [...this.stockItems];
  }

  private deleteItem(params: { stockItem }) {
    this.stockItems = without(this.stockItems, params.stockItem);
  }

  protected createOrderInfoForm() {
    this.stockOrderForm = this.fb.group({
      reference_code: { value: null, disabled: true },
      name: '',
      status: { value: null, disabled: true },
    } as StockOrderForm);
  }
}
