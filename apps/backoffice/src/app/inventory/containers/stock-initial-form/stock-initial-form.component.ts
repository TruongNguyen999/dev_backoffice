import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  STOCK_CATEGORY,
  STOCK_ISSUE_TYPE,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-stock-initial-form',
  templateUrl: './stock-initial-form.component.html',
  styleUrls: ['./stock-initial-form.component.scss'],
})
export class StockInitialFormComponent implements OnInit, OnDestroy {
  stock_initial_id: string;
  isEdit: boolean = false;
  isFinish: boolean = false;

  stockInitialForm: FormGroup;
  searchProductForm: FormGroup;
  stockInitialItemForm: FormGroup;

  isLoading = false;

  defaultProduct = this.fb.group({
    id: null,
    name: null,
    system_qty: 0,
    actual_qty: 0,
    diff_qty: [{ value: 0, disabled: true }],
  });
  selectedProduct: { index: number; data: any } = {
    index: -1,
    data: this.defaultProduct.value,
  };
  isProductSectionDialog = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private header: HeaderService,
    private message: NzMessageService,
    private modalService: NzModalService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
  ) {}

  ngOnInit() {
    this.header.title = 'inventory.stock_initial.title';
    this.stock_initial_id = this.activatedRoute.snapshot.paramMap.get('id');
    this.activatedRoute.data.subscribe(data => {
      this.isEdit = data.isEdit;
    });

    this.createStockInitialInfoForm();
    this.createStockInitialItemsForm();
    this.createSearchProductForm();

    if (this.stock_initial_id) {
      this.getStockInitialInfo(this.stock_initial_id);
    }
    this.searchProductForm.get('product_id').valueChanges.subscribe(value => {
      this.onProductSelected(value);
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  private createStockInitialInfoForm() {
    const hashedString = hashStrFromPushId(generatePushId());
    const code = 'SCR';
    this.stockInitialForm = this.fb.group({
      code: [
        `${code}-${hashedString}`,
        // [Validators.required],
      ],
      note: [{ value: null, disabled: !this.isEdit }],
      warehouse_id: [
        { value: null, disabled: !this.isEdit },
        [Validators.required],
      ],
      // warehouse_name: '',
      status: [{ value: STOCK_ORDER_STATUS.DRAFT, disabled: !this.isEdit }],
    });
  }

  private getStockInitialInfo(id: string) {
    this.inventoryService
      .getStockOrderDetail(id, STOCK_CATEGORY.RECEIPT)
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const stock_initial = res.data.stock_transactions || {};
          const items = this.transformDataToFormValue(stock_initial['items']);

          this.isFinish = stock_initial.status == 'completed';
          this.stockInitialForm.patchValue({
            id: stock_initial.id,
            code: stock_initial.code,
            note: stock_initial.note,
            warehouse_id: stock_initial.warehouse_id,
            // warehouse_name: stock_initial.warehouse_name,

            status: stock_initial.status,
            items: items,
          });

          // Items trong Purchase
          const formGroups = items.map(item => this.productToControl(item));
          const formArray = this.fb.array(formGroups);
          this.stockInitialItemForm.setControl('items', formArray);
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
  private createStockInitialItemsForm() {
    this.stockInitialItemForm = this.fb.group({
      items: this.fb.array([], Validators.required),
    });
  }

  transformDataToFormValue(items: any[]): any[] {
    if (!Array.isArray(items)) {
      return [];
    }

    return items.map(function(item) {
      if (item.custom_quantity) item.system_qty = item.custom_quantity;
      return {
        id: item.id,
        product_id: item.product_id,
        name: item.name,
        code: item.code,
        location_id: item.location_id,
        unit_id: item.unit_id,
        lot_code: item.lot_code,
        exp_date: item.exp_date,
        system_qty: item.system_qty || 0,
        actual_qty: item.actual_qty || 0,
        diff_qty: item.diff_qty || 0,
        diff_type: item.diff_type,
        variant_name: item.variant_name,
        loss_value: item.loss_value,
      };
    });
  }

  get productsFormArray() {
    return this.stockInitialItemForm.get('items') as FormArray;
  }

  productToControl(item: any) {
    console.log(item);
    if (item.custom_quantity) item.system_qty = item.custom_quantity;
    return this.fb.group({
      id: [{ value: item.id, disabled: !this.isEdit }],
      product_id: [{ value: item.product_id, disabled: !this.isEdit }],
      name: [{ value: item.name, disabled: !this.isEdit }],
      code: [{ value: item.code, disabled: !this.isEdit }],
      location_id: [{ value: item.location_id, disabled: !this.isEdit }],
      unit_id: [{ value: item.unit_id, disabled: !this.isEdit }],
      lot_code: [{ value: item.lot_code, disabled: !this.isEdit }],
      exp_date: [{ value: item.exp_date, disabled: !this.isEdit }],
      system_qty: [{ value: item.system_qty, disabled: !this.isEdit }],
      actual_qty: [{ value: item.actual_qty, disabled: !this.isEdit }],
      diff_qty: [{ value: item.diff_qty, disabled: !this.isEdit }],
      diff_type: [{ value: item.diff_type, disabled: !this.isEdit }],
      variant_name: [{ value: item.variant_name, disabled: !this.isEdit }],
      loss_value: [{ value: item.loss_value, disabled: !this.isEdit }],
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
  getProductClass(diff_qty: number): string {
    if (diff_qty > 0) {
      return 'row-normal'; // Thừa hàng
    } else if (diff_qty < 0) {
      return 'row-danger'; // Thiếu hàng
    } else {
      return 'row-warning'; // Đúng hàng (không chênh lệch)
    }
  }

  onBack() {
    this.router.navigate([`/inventory/stock-initial`]);
  }

  onEdit() {
    this.router.navigate([
      `/inventory/stock-initial/update/${this.stock_initial_id}`,
    ]);
  }

  onSave() {
    this.stockInitialForm.markAllAsTouched();
    if (!this.stockInitialForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate(
        'inventory.stock_initial.save_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        let payload = {
          ...this.stockInitialForm.value,
          ...this.stockInitialItemForm.value,
        };

        // fix EPOS-742
        delete payload.code;

        payload = {
          ...payload,
          transaction_category: STOCK_CATEGORY.RECEIPT,
          transaction_type: STOCK_ISSUE_TYPE.STOCK_INIT,
          note: payload.note || 'Khai báo tồn kho đầu kỳ',
          items: payload.items.map(item => ({
            ...item,
            product_variant_id: item.id,
            quantity: item.system_qty,
          })),
        };

        if (this.stock_initial_id) {
          this.inventoryService
            .updateStockOrder(
              this.stock_initial_id,
              payload,
              STOCK_CATEGORY.RECEIPT,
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
                  `/inventory/stock-initial/detail/${res.data.updatedStockTransaction['id']}`,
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
                  `/inventory/stock-initial/detail/${res.data.newStockTransaction['id']}`,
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

  /**
   * Xác nhận Phiếu kiểm kê này
   */
  onConfirm() {
    this.stockInitialForm.markAllAsTouched();
    if (!this.stockInitialForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate(
        'inventory.stock_initial.confirmed_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockInitialForm.value,
          ...this.stockInitialItemForm.value,
          status: 'completed',
        };

        if (this.stock_initial_id) {
          this.inventoryService
            .updateStockCountReceipt(this.stock_initial_id, payload)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.updatedStockCountReceipt)
              ) {
                this.message.success(
                  this.transloco.translate('update_success'),
                );
                // this.router.navigateByUrl(
                //   `/inventory/stock-initial/detail/${res.data.updatedStockCountReceipt['id']}`,
                // );
                this.router.navigateByUrl(`/inventory/stock-initial`);
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        }
      },
      nzOnCancel: () => {},
    });
  }

  /**
   * Hủy phiếu kiểm kê này
   */
  onCancel() {
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate(
        'inventory.stock_initial.cancel_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockInitialForm.value,
          ...this.stockInitialItemForm.value,
        };

        if (this.stock_initial_id) {
          this.inventoryService
            .removeStockCountReceipt(this.stock_initial_id)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.deletedStockCountReceipt)
              ) {
                this.message.success(
                  this.transloco.translate('remove_success'),
                );
                this.router.navigateByUrl(`/inventory/stock-initial`);
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        }
      },
      nzOnCancel: () => {},
    });
  }
}
