import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  STOCK_CATEGORY,
  STOCK_CATEGORY_TO_CODE_KEY,
  STOCK_ISSUE_TYPE,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';
import { StockOrderForm } from '@bo/inventory/modals/stock-order-vm';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { combineLatest } from 'rxjs';
import { distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
  selector: 'be-transfer-order-form',
  templateUrl: './transfer-order-form.component.html',
  styleUrls: ['./transfer-order-form.component.scss'],
})
export class TransferOrderFormComponent implements OnInit, OnDestroy {
  transfer_id: string;
  parent_id: string;
  fromPage: string = '';

  stockOrderForm: FormGroup;
  searchProductForm: FormGroup;
  stockOrderItemForm: FormGroup;
  warehouseIdValue: any = null;
  isLoading = false;

  defaultProduct = this.fb.group({
    id: null,
    name: null,
    unit: null,
    quantity: 0,
    price: 0,
    discount_per_unit: 0,
    total: [{ value: 0, disabled: true }],
  });
  selectedProduct: { index: number; data: any } = {
    index: -1,
    data: this.defaultProduct.value,
  };
  isProductSectionDialog = false;

  info_purchase = 'inventory.info.purchase_transfers';

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private header: HeaderService,
    private message: NzMessageService,
    private modalService: NzModalService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
  ) {
    this.activatedRoute.queryParams.subscribe(params => {
      if ('frompage' in params) {
        this.fromPage = params['frompage'];
      }
    });
  }

  ngOnInit() {
    this.header.title = 'inventory.purchase_transfers.title';
    this.info_purchase = 'inventory.purchase_transfers.info';
    this.transfer_id = this.activatedRoute.snapshot.paramMap.get('transferId');
    this.activatedRoute.queryParams.subscribe(params => {
      this.parent_id = params['parent_id'];
    });

    this.createOrderInfoForm();
    this.createOrderItemsForm();
    this.createSearchProductForm();
    this.stockOrderForm
      .get('transaction_category')
      .setValue(STOCK_CATEGORY.TRANSFER);
    this.stockOrderForm
      .get('transaction_type')
      .setValue(STOCK_ISSUE_TYPE.INTERNAL);
    if (this.transfer_id) {
      this.getPurchaseInfo(this.transfer_id);
    } else if (this.parent_id) {
      this.getPurchaseInfo(this.parent_id);
    }
    this.searchProductForm.get('product_id').valueChanges.subscribe(value => {
      this.onProductSelected(value);
    });

    const warehouseControl = this.stockOrderForm.get('warehouse_id');
    if (warehouseControl) {
      warehouseControl.valueChanges
        .pipe(distinctUntilChanged())
        .subscribe(value => {
          if (value) {
            this.warehouseIdValue = value;

            const productControl = this.searchProductForm.get('product_id');
            if (productControl) {
              productControl.enable();
            }

            // Trì hoãn disable để thoát khỏi vòng valueChanges
            setTimeout(() => {
              warehouseControl.disable();
            });
          } else {
            this.warehouseIdValue = null;

            const productControl = this.searchProductForm.get('product_id');
            if (productControl) {
              productControl.reset();
              productControl.disable();
            }

            warehouseControl.enable(); // có thể không cần setTimeout ở đây nếu không gây loop
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  private createOrderInfoForm() {
    const hashedString = hashStrFromPushId(generatePushId());
    const code = STOCK_CATEGORY_TO_CODE_KEY[STOCK_CATEGORY.TRANSFER];
    this.stockOrderForm = this.fb.group({
      // parent_id: '',
      // parent_code: '',
      reference_code: [
        `${code}-${hashedString}`,
        // [Validators.required],
        // this.validateOrder.bind(this),
      ],
      // name: ['', Validators.required],
      note: '',
      transaction_category: [STOCK_CATEGORY.TRANSFER, Validators.required],
      transaction_type: [STOCK_ISSUE_TYPE.INTERNAL, Validators.required],
      transaction_date: [{ value: new Date(), disabled: true }],

      // supplier_id: null,
      // supplier_name: null,
      supplier_pay: 0,
      pay_supplier_money: 0,
      pay_supplier: 0,
      // expected_delivery_date: null,

      warehouse_id: null,
      // warehouse_name: null,
      to_warehouse_id: null,
      // to_warehouse_name: null,

      total: [{ value: 0, disabled: true }, Validators.required],
      discount_value: 0,
      has_vat: false,
      vat: 0,
      import_cost: 0,
      other_costs: 0,

      status: STOCK_ORDER_STATUS.DRAFT,
    } as StockOrderForm);
  }

  private createSearchProductForm() {
    this.searchProductForm = this.fb.group({
      product_id: [{ value: null, disabled: true }],
    });
  }
  private createOrderItemsForm() {
    this.stockOrderItemForm = this.fb.group({
      items: this.fb.array([], Validators.required),
    });
  }

  private getPurchaseInfo(id: string) {
    this.inventoryService.getStockOrderDetail(id).subscribe(res => {
      if (res && res.error === 0 && isNonEmptyData(res.data)) {
        const purchase = res.data.stock_transactions || {};
        const items = this.transformDataToFormValue(purchase['items']);

        this.stockOrderForm.patchValue({
          id: this.parent_id == id ? '' : purchase.id,
          parent_id: this.parent_id == id ? this.parent_id : purchase.parent_id,
          // reference_code: purchase.reference_code,
          // name: purchase.name,
          note: purchase.note,
          transaction_category: STOCK_CATEGORY.TRANSFER,
          transaction_type: STOCK_ISSUE_TYPE.INTERNAL,
          transaction_date: purchase.transaction_date,

          supplier_id: purchase.supplier_id,
          // supplier_name: purchase.supplier_name,
          supplier_pay: purchase.supplier_pay,
          pay_supplier_money: purchase.pay_supplier_money,
          pay_supplier: purchase.pay_supplier,
          expected_delivery_date: purchase.expected_delivery_date,

          warehouse_id: purchase.warehouse_id,
          // warehouse_name: purchase.warehouse_name,
          to_warehouse_id: purchase.to_warehouse_id,
          // to_warehouse_name: purchase.to_warehouse_name,

          total: purchase.total || 0,
          discount_value: purchase.discount_value || 0,
          has_vat: purchase.has_vat || false,
          vat: purchase.vat || 0,
          import_cost: purchase.import_cost || 0,
          other_costs: purchase.other_costs || 0,

          status: purchase.status,
          items: items,
        });

        // Items trong Purchase
        const formGroups = items.map(item => this.productToControl(item));
        const formArray = this.fb.array(formGroups);
        this.stockOrderItemForm.setControl('items', formArray);
        // Childs
      } else if (res && res.msg) {
        this.message.error(this.transloco.translate(res.msg));
      }
    });
  }

  transformDataToFormValue(items: any[]): any[] {
    if (!Array.isArray(items)) {
      return [];
    }

    return items.map(function(item) {
      return {
        id: item.id,
        product_variant_id: item.product_variant_id,
        name: item.name,
        code: item.code,
        unit: item.unit || '',
        quantity: item.quantity | item.custom_quantity | 0,
        stock_quantity: item.stock_quantity || 0,
        cost_price: 0,
        discount_per_unit: 0,
        vat: 0,
        total: 0,
        type: 'product',
        batches: [],
      };
    });
  }

  get productsFormArray() {
    return this.stockOrderItemForm.get('items') as FormArray;
  }

  productToControl(item: any) {
    return this.fb.group({
      id: item.id,
      transaction_id: item.transaction_id || '',
      product_variant_id: item.product_variant_id || item.id || '',
      name: item.name,
      code: item.code,
      unit: item.unit || '',
      quantity: item.quantity | item.custom_quantity | 0,
      stock_quantity: item.stock_quantity || 0,
      cost_price: 0,
      discount_per_unit: 0,
      vat: 0,
      total: 0,
      type: 'product',
      batches: [],
    });
  }

  onAddProduct() {
    this.selectedProduct = {
      index: -1,
      data: this.defaultProduct.value,
    };
    this.isProductSectionDialog = true;
  }

  onRemoveProduct(index: number) {
    this.productsFormArray.removeAt(index);
  }

  onProductSelected(product_item: any) {
    if (!product_item) return;
    if (this.selectedProduct.index === -1) {
      const productGroup = this.productToControl(product_item);
      this.productsFormArray.push(productGroup);
    } else {
      const sectionControl = this.productsFormArray.at(
        this.selectedProduct.index,
      );
      sectionControl.patchValue({ name: product_item.name });
    }
  }

  onCancel() {
    if (this.fromPage && this.fromPage != '')
      this.router.navigate([`/inventory/transfer-orders/approval`]);
    else this.router.navigate([`/inventory/transfer-orders`]);
  }

  onEdit() {
    const extras = this.fromPage
      ? { queryParams: { frompage: this.fromPage } }
      : {};
    this.router.navigate(
      [`/inventory/transfer-orders/update/` + this.transfer_id],
      extras,
    );
  }

  createDraftOrder() {
    this.stockOrderForm.markAllAsTouched();
    if (!this.stockOrderForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate(
        'inventory.purchase_transfers.save_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const products = this.stockOrderItemForm.value;
        const cleanedItems = products.items.map(
          ({ stock_quantity, ...rest }) => rest,
        );

        const payload = {
          ...this.stockOrderForm.value,
          items: cleanedItems,
          warehouse_id: this.warehouseIdValue
        };

        const extras = this.fromPage
          ? { queryParams: { frompage: this.fromPage } }
          : {};
        const btnDetailLink = `/inventory/transfer-orders/detail/`;

        if (this.transfer_id) {
          this.inventoryService
            .updateStockOrder(this.transfer_id, payload)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.updatedStockTransaction)
              ) {
                this.message.success(
                  this.transloco.translate('update_success'),
                );
                this.router.navigateByUrl(
                  btnDetailLink + `${res.data.updatedStockTransaction['id']}`,
                  extras,
                );
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        } else {
          this.inventoryService
            .createStockOrder(payload, STOCK_CATEGORY.RECEIPT)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.newStockTransaction)
              ) {
                this.message.success(
                  this.transloco.translate('create_success'),
                );
                this.router.navigateByUrl(
                  btnDetailLink + `${res.data.newStockTransaction['id']}`,
                  extras,
                );
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        }
      },
      nzOnCancel: () => {},
    });
  }

  resetDraftOrder() {

  }
}
