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
import { ProductInfo } from '@bo/inventory/components/common-product-info/common-product-info.component';
import { EditItemDialogComponent } from '@bo/inventory/components/edit-item-dialog/edit-item-dialog.component';
import { StockItemsTableColumnDef } from '@bo/inventory/components/stock-items-table';
import { STOCK_ORDER_FLOWS } from '@bo/inventory/constants/inventory';
import { StockOrderForm } from '@bo/inventory/modals/stock-order-vm';
import { TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { get, orderBy, without } from 'lodash-es';
import { of } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { AddItemDialogComponent } from '../../components/add-item-dialog/add-item-dialog.component';
import { BaseStockOrderDetailComponent } from '../base-stock-order-detail.component';

@Component({
  selector: 'be-send-purchase-order',
  templateUrl: './send-purchase-order.component.html',
  styleUrls: ['./send-purchase-order.component.scss'],
})
export class SendPurchaseOrderComponent extends BaseStockOrderDetailComponent
  implements OnInit {
  @Input()
  STOCK_ORDER_STATUS = STOCK_ORDER_STATUS;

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

  sending = false;
  deleting = false;
  canceling = false;
  delivering = false;

  isOwner = false;
  isAdmin = false;
  isDraft: boolean;

  stockInfo = {} as IStockOrderDetailItem;
  currentProduct = {} as ProductInfo;
  visibleAddItem = false;
  @ViewChild('addItemDialogComponent', { static: true }) addItemDialogComponent: AddItemDialogComponent;
  visibleEditItem = false;
  @ViewChild('editItemDialogComponent', { static: true }) editItemDialogComponent: EditItemDialogComponent;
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
    private stockOrderService: StockOrderService,
    private appContext: AppContext,
  ) {
    super();
  }

  ngOnInit() {
    this.appContext.user$.subscribe(user => {
      this.isAdmin = get(user, 'role') === 'owner';
    });
    this.createOrderInfoForm();
  }

  openAddItemDialog(productId: string) {
    this.visibleAddItem = true;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.currentProduct = {} as ProductInfo;
    this.addItemDialogComponent.value = { custom_quantity: 1 };

    this.stockOrderService
      .getStockInfoOfProducts({
        site_id: this.stockOrderForm.getRawValue().toSiteId,
        products: [productId],
      })
      .subscribe(({ rows: [stockInfo] }) => {
        // this.stockInfo = stockInfo;
        // this.currentProduct = {
        //   product_name: stockInfo.product_name,
        //   product_code: stockInfo.product_code,
        //   cost_price: +stockInfo.cost_price,
        // };
      });
  }

  onOkAddItemDialog() {
    this.visibleAddItem = false;
    this.addItem({
      stockInfo: this.stockInfo,
      custom_quantity: this.addItemDialogComponent.value.custom_quantity,
      cost_price: this.addItemDialogComponent.value.cost_price,
      savecost_price: this.addItemDialogComponent.value.savecost_price,
    });
  }

  openEditItemDialog(params) {
    const { stockItem } = params;

    this.visibleEditItem = true;
    this.stockInfo = {} as IStockOrderDetailItem;
    this.currentProduct = {} as ProductInfo;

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
        //   custom_quantity: stockItem.custom_quantity,
        //   cost_price: stockItem.cost_price,
        // };
      });
  }

  onOkEditItemDialog() {
    this.visibleEditItem = false;
    this.editItem({
      stockInfo: this.stockInfo,
      custom_quantity: this.editItemDialogComponent.value.custom_quantity,
      cost_price: +this.editItemDialogComponent.value.cost_price,
      savecost_price: Boolean(this.editItemDialogComponent.value.savecost_price),
    });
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

  addItem(params: { stockInfo: IStockOrderDetailItem; custom_quantity: number; cost_price?: number; savecost_price?: boolean }) {
    const stockInfo = params.stockInfo;

    const foundProduct = this.stockItems.find(
      p => p.product_id === params.stockInfo.product_id,
    );

    const nextcustom_quantity = foundProduct
      ? foundProduct.custom_quantity + params.custom_quantity
      : params.custom_quantity;

    const cost_price = foundProduct
      ? foundProduct.cost_price
      : +params.cost_price || +stockInfo.cost_price;

    const newStockItem: IStockOrderDetailItem = {
      product_id: stockInfo.product_id,
      product_name: stockInfo.product_name,
      product_code: stockInfo.product_code,
      type: '',
      note: '',
      unit: '',
      custom_quantity: 0,
      cost_price: 0,
      discount: 0,
      vat: 0
    };

    let stockItems = this.stockItems;
    if (foundProduct) {
      stockItems = this.stockItems.filter(
        prod => prod.product_id !== newStockItem.product_id,
      );
    }

    if ([newStockItem].concat(stockItems).length <= 500) {
      this.stockItems = [newStockItem].concat(stockItems);
    } else {
      alert(`You can't add more than 500 items!`);
    }
  }

  deleteItem(params: { stockItem }) {
    this.stockItems = without(this.stockItems, params.stockItem);
  }

  deleteOrder() {
    this.deleting = true;
    this.stockOrderService
      .deletePurchaseOrder({
        id: this._order.id,
      })
      .pipe(
        finalize(() => this.deleting = false),
      )
      .subscribe(() => this.router.navigate(['/inventory/purchase-order-requests']));
  }

  sendOrder() {
    this.sending = true;
    this.stockOrderService
      .sendPurchaseOrder({
        id: this._order.id,
        items: this.stockItems.map(item => ({
          product_id: item.product_id,
          custom_quantity: item.custom_quantity,
          cost_price: item.cost_price,
          id: item.product_id,
        })),
      })
      .pipe(
        switchMap(() => {
          if (this._order.flow === STOCK_ORDER_FLOWS.EXTERNAL) {
            return this.stockOrderService.deliverPurchaseOrder(
              { id: this._order.id },
            );
          }
          return of(null);
        }),
        finalize(() => (this.sending = false)),
      )
      .subscribe(() => {
        if (this._order.flow === STOCK_ORDER_FLOWS.INTERNAL) {
          this.router.navigate(['..'], { relativeTo: this.route });
        } else {
          this.router.navigate(['..', 'receive'], { relativeTo: this.route });
        }
      });
  }

  cancelOrder() {
    this.canceling = true;
    this.stockOrderService
      .cancelPurchaseOrder({
        id: this._order.id,
      })
      .pipe(
        finalize(() => this.canceling = false),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }

  deliverOrder() {
    this.delivering = true;
    this.stockOrderService.deliverPurchaseOrder(
      { id: this._order.id },
    ).pipe(
      finalize(() => this.delivering = false),
    ).subscribe(() => (
      this.router.navigate(['..'], { relativeTo: this.route })
    ));
  }

  protected createOrderInfoForm() {
    this.stockOrderForm = this.fb.group({
      reference_code: { value: null, disabled: true },
      name: '',
      status: { value: null, disabled: true },
    } as StockOrderForm);
  }

  private editItem(params: {
    stockInfo: IStockOrderDetailItem;
    custom_quantity: number;
    cost_price: number;
    savecost_price: boolean;
  }) {
    const foundIndex = this.stockItems.findIndex(
      p => p.product_id === params.stockInfo.product_id,
    );
    const foundItem = this.stockItems[foundIndex];

    this.stockItems[foundIndex] = {
      ...foundItem,
      custom_quantity: params.custom_quantity,
      cost_price: params.cost_price,
    };

    this.stockItems = [...this.stockItems];
  }
}
