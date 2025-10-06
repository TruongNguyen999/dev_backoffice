import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  INVENTORY_TRANSACTION_TYPE,
  STOCK_CATEGORY,
  STOCK_CATEGORY_TO_CODE_KEY,
  STOCK_CATEGORY_TO_I18N_KEY,
  STOCK_CATEGORY_TO_ROUTE_PATH,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { startOfToday } from 'date-fns';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { combineLatest } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { StockOrderForm } from '../../modals/stock-order-vm';

@Component({
  selector: 'be-purchase-order-form',
  templateUrl: './purchase-order-form.component.html',
  styleUrls: ['./purchase-order-form.component.scss'],
})
export class PurchaseOrderFormComponent implements OnInit, OnDestroy {
  STOCK_CATEGORY = STOCK_CATEGORY;
  transactionCategory: string = 'purchase_order';
  purchase_id: string;
  parent_id: string;

  stockOrderForm: FormGroup;
  searchProductForm: FormGroup;
  stockOrderItemForm: FormGroup;

  isLoading = false;
  //stockItems: IStockOrderDetailItem[] = [];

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

  info_purchase = 'inventory.info.purchase_orders';

  get getSiteId(): FormControl {
    return this.stockOrderForm.get('site_id') as FormControl;
  }

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private header: HeaderService,
    private message: NzMessageService,
    private modalService: NzModalService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
  ) {}

  ngOnInit() {
    this.header.title = 'inventory.purchase_orders';
    this.purchase_id = this.activatedRoute.snapshot.paramMap.get('purchaseId');
    this.activatedRoute.queryParams.subscribe(params => {
      this.parent_id = params['parent_id'];
    });

    this.activatedRoute.data.subscribe(data => {
      this.transactionCategory = data.TransactionCategory;
      this.header.title =
        'inventory.' + STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
      this.info_purchase =
        'inventory.info.' +
        STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
    });

    this.createOrderInfoForm();
    this.createOrderItemsForm();
    this.createSearchProductForm();
    this.stockOrderForm
      .get('transaction_category')
      .setValue(this.transactionCategory);
    if (this.purchase_id) {
      this.getPurchaseInfo(this.purchase_id);
    } else if (this.parent_id) {
      this.getPurchaseInfo(this.parent_id);
    }
    this.searchProductForm.get('product_id').valueChanges.subscribe(value => {
      this.onProductSelected(value);
    });
    combineLatest([
      this.stockOrderForm.get('total').valueChanges,
      this.stockOrderForm.get('discount_value').valueChanges,
      this.stockOrderForm.get('vat').valueChanges,
    ]).subscribe(() => {
      this.updateImportCost();
    });
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  disabledDate = (date: Date) => {
    if (!date) {
      return false;
    }

    return date < startOfToday();
  };

  private createOrderInfoForm() {
    const hashedString = hashStrFromPushId(generatePushId());
    const code = STOCK_CATEGORY_TO_CODE_KEY[this.transactionCategory];
    this.stockOrderForm = this.fb.group({
      // parent_id: '',
      // parent_code: '',
      reference_code: [
        `${code}-${hashedString}`,
        // [Validators.required],
        // this.validateOrder.bind(this),
      ],
      name: this.isREQUEST() ? ['', Validators.required] : '',
      note: '',
      transaction_category: [
        STOCK_CATEGORY.PURCHASE_ORDER,
        Validators.required,
      ],
      transaction_type: [INVENTORY_TRANSACTION_TYPE.PR, Validators.required],
      transaction_date: [{ value: new Date(), disabled: true }],

      supplier_id: this.isORDER() ? [null, Validators.required] : null,
      // supplier_name: null,
      supplier_pay: 0,
      pay_supplier_money: 0,
      pay_supplier: 0,
      expected_delivery_date: this.isREQUEST()
        ? [null, Validators.required]
        : null,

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

      site_id: null,
    } as StockOrderForm);
  }

  private getPurchaseInfo(id: string) {
    this.inventoryService
      .getStockOrderDetail(id, this.transactionCategory)
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const purchase = res.data.stock_transactions || {};
          const items = this.transformDataToFormValue(purchase['items']);

          this.stockOrderForm.patchValue({
            id: this.parent_id == id ? '' : purchase.id,
            parent_id:
              this.parent_id == id ? this.parent_id : purchase.parent_id,
            // reference_code: purchase.reference_code,
            name: purchase.name,
            note: purchase.note,
            transaction_category: purchase.transaction_category,
            transaction_type: purchase.transaction_type,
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
            site_id: purchase.created_at_site_id,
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

  private createSearchProductForm() {
    this.searchProductForm = this.fb.group({
      product_id: '',
    });
  }
  private createOrderItemsForm() {
    this.stockOrderItemForm = this.fb.group({
      items: this.fb.array([], Validators.required),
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
        cost_price: item.cost_price || 0,
        discount_per_unit: item.discount | item.discount_per_unit || 0,
        vat: item.vat || 0,
        total: item.total || 0,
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
      cost_price: item.cost_price || 0,
      discount_per_unit: item.discount || item.discount_per_unit || 0,
      vat: item.vat || 0,
      total:
        (item.quantity | item.custom_quantity) * item.cost_price -
          (item.discount || item.discount_per_unit) || 0,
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
      productGroup.valueChanges.subscribe(() => {
        this.updateItemTotal(productGroup);
        this.updateGrandTotal();
      });

      this.productsFormArray.push(productGroup);
    } else {
      const sectionControl = this.productsFormArray.at(
        this.selectedProduct.index,
      );
      sectionControl.patchValue({ name: product_item.name });
    }
  }

  updateItemTotal(productControl: FormGroup) {
    const quantity = productControl.get('quantity').value;
    const price = productControl.get('cost_price').value;
    const discount = productControl.get('discount_per_unit').value;

    // Tính toán lại ở đây, ví dụ:
    const totalPrice = price * quantity - discount;

    productControl
      .get('total')
      .setValue(totalPrice >= 0 ? totalPrice : 0, { emitEvent: false });
  }
  updateGrandTotal() {
    const grandTotal = this.productsFormArray.controls.reduce(
      (sum, group: FormGroup) => {
        const itemTotal = group.get('total').value || 0;
        return sum + itemTotal;
      },
      0,
    );

    const grandDiscount = this.productsFormArray.controls.reduce(
      (sum, group: FormGroup) => {
        const itemTotal = group.get('discount_per_unit').value || 0;
        return sum + itemTotal;
      },
      0,
    );

    this.stockOrderForm.get('total').setValue(grandTotal, { emitEvent: false });
    this.stockOrderForm
      .get('discount_value')
      .setValue(grandDiscount, { emitEvent: false });
  }

  updateImportCost() {
    const total = this.stockOrderForm.get('total').value || 0;
    const discount = this.stockOrderForm.get('discount_value').value || 0;
    const vat = this.stockOrderForm.get('vat').value || 0;

    const vatAmount = ((total - discount) * vat) / 100;
    const import_cost = total - discount + vatAmount;
    this.stockOrderForm
      .get('import_cost')
      .setValue(import_cost, { emitEvent: false });
  }

  // private validateOrder(
  //   control: AbstractControl,
  // ): Observable<ValidationErrors | null> {
  //   return this.stockOrderService
  //     .existStockOrderNo({ orderNo: control.value })
  //     .pipe(map(exists => (exists ? { orderNoExists: true } : null)));
  // }

  onCancel() {
    const backLink = `/inventory/${
      STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
    }`;
    this.router.navigate([backLink]);
  }

  onEdit() {
    const detailLink = `/inventory/${
      STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
    }/update/`;
    this.router.navigate([detailLink + this.purchase_id]);
  }

  createDraftOrder() {
    this.stockOrderForm.markAllAsTouched();
    if (!this.stockOrderForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('product.save_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockOrderForm.getRawValue(),
          ...this.stockOrderItemForm.value,
        };

        if (!this.isREQUEST()) {
          delete payload.name;
          delete payload.site_id;
        }

        const btnDetailLink = `/inventory/${
          STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
        }/detail/`;

        if (this.purchase_id) {
          this.inventoryService
            .updateStockOrder(
              this.purchase_id,
              payload,
              this.transactionCategory,
            )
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
                );
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        } else {
          this.inventoryService
            .createStockOrder(payload, this.transactionCategory)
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

  isORDER() {
    return STOCK_CATEGORY.PURCHASE_ORDER == this.transactionCategory;
  }
  isISSUE() {
    return STOCK_CATEGORY.ISSUE == this.transactionCategory;
  }
  isREQUEST() {
    return STOCK_CATEGORY.PURCHASE_REQUEST == this.transactionCategory;
  }
  isRECEIPT() {
    return STOCK_CATEGORY.RECEIPT == this.transactionCategory;
  }
  isTRANSFER() {
    return STOCK_CATEGORY.TRANSFER == this.transactionCategory;
  }
  isADJUSTMENT() {
    return STOCK_CATEGORY.ADJUSTMENT == this.transactionCategory;
  }
}
