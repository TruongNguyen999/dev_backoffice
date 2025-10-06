import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';
import { STOCK_ORDER_STATUS } from '@bepos/models-v1';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-stock-check-form',
  templateUrl: './stock-check-form.component.html',
  styleUrls: ['./stock-check-form.component.scss'],
})
export class StockCheckFormComponent implements OnInit, OnDestroy {
  stock_check_id: string;
  isEdit: boolean = false;
  isFinish: boolean = false;

  stockCheckForm: FormGroup;
  searchProductForm: FormGroup;
  stockCheckItemForm: FormGroup;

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

  statusOptions: { key: string; label: string }[] = [];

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
    this.header.title = 'inventory.stock_check.title';
    this.stock_check_id = this.activatedRoute.snapshot.paramMap.get('id');
    this.activatedRoute.data.subscribe(data => {
      this.isEdit = data.isEdit;
    });

    this.createStockCheckInfoForm();
    this.createStockCheckItemsForm();
    this.createSearchProductForm();

    if (this.stock_check_id) {
      this.getStockCheckInfo(this.stock_check_id);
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

  private createStockCheckInfoForm() {
    const hashedString = hashStrFromPushId(generatePushId());
    const code = 'SCR';
    this.stockCheckForm = this.fb.group({
      code: [
        `${code}-${hashedString}`,
        // [Validators.required],
      ],
      note: [{ value: '', disabled: !this.isEdit }],
      warehouse_id: [
        { value: '', disabled: !this.isEdit },
        [Validators.required],
      ],
      // warehouse_name: '',
      total_sku_count: [{ value: 0, disabled: true }],
      total_diff_qty: [{ value: 0, disabled: true }],
      status: [{ value: STOCK_ORDER_STATUS.DRAFT, disabled: !this.isEdit }],
    });
  }

  private getStockCheckInfo(id: string) {
    this.inventoryService.getStockCountReceipt(id).subscribe(res => {
      if (res && res.error === 0 && isNonEmptyData(res.data)) {
        const stock_check = res.data.stock_count_receipt || {};
        const items = this.transformDataToFormValue(stock_check['items']);

        this.isFinish = stock_check.status == 'completed';
        this.stockCheckForm.patchValue({
          id: stock_check.id,
          code: stock_check.code,
          note: stock_check.note,
          warehouse_id: stock_check.warehouse_id,
          // warehouse_name: stock_check.warehouse_name,

          total_sku_count: stock_check.total_sku_count || 0,
          total_diff_qty: stock_check.total_diff_qty || 0,

          status: stock_check.status,
          items: items,
        });

        // Items trong Purchase
        const formGroups = items.map(item => this.productToControl(item));
        const formArray = this.fb.array(formGroups);
        this.stockCheckItemForm.setControl('items', formArray);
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
  private createStockCheckItemsForm() {
    this.stockCheckItemForm = this.fb.group({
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
    return this.stockCheckItemForm.get('items') as FormArray;
  }

  productToControl(item: any) {
    return this.fb.group({
      id: [{ value: item.id, disabled: !this.isEdit }],
      product_id: [{ value: item.product_id, disabled: !this.isEdit }],
      name: [{ value: item.name, disabled: !this.isEdit }],
      code: [{ value: item.code, disabled: !this.isEdit }],
      location_id: [{ value: item.location_id, disabled: !this.isEdit }],
      unit_id: [{ value: item.unit_id, disabled: !this.isEdit }],
      lot_code: [{ value: item.lot_code, disabled: !this.isEdit }],
      exp_date: [{ value: item.exp_date, disabled: !this.isEdit }],
      system_qty: [{ value: item.stock_quantity, disabled: !this.isEdit }],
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
  getProductClass(diff_qty: number): string {
    if (diff_qty > 0) {
      return 'row-normal'; // Thừa hàng
    } else if (diff_qty < 0) {
      return 'row-danger'; // Thiếu hàng
    } else {
      return 'row-warning'; // Đúng hàng (không chênh lệch)
    }
  }

  updateItemTotal(productControl: FormGroup) {
    const system_qty = productControl.get('system_qty').value;
    const actual_qty = productControl.get('actual_qty').value;
    productControl
      .get('diff_qty')
      .setValue(system_qty - actual_qty, { emitEvent: false });
  }
  updateGrandTotal() {
    const grandTotal = this.productsFormArray.controls.reduce(
      (sum, group: FormGroup) => {
        const itemTotal = group.get('system_qty').value || 0;
        return sum + itemTotal;
      },
      0,
    );

    const grandDiscount = this.productsFormArray.controls.reduce(
      (sum, group: FormGroup) => {
        const itemTotal = group.get('diff_qty').value || 0;
        return sum + itemTotal;
      },
      0,
    );

    this.stockCheckForm
      .get('total_sku_count')
      .setValue(grandTotal, { emitEvent: false });
    this.stockCheckForm
      .get('total_diff_qty')
      .setValue(grandDiscount, { emitEvent: false });
  }

  onBack() {
    this.router.navigate([`/inventory/stock-check`]);
  }

  onEdit() {
    this.router.navigate([
      `/inventory/stock-check/update/${this.stock_check_id}`,
    ]);
  }

  onSave() {
    this.stockCheckForm.markAllAsTouched();
    if (!this.stockCheckForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('inventory.stock_check.save_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockCheckForm.value,
          ...this.stockCheckItemForm.value,
        };

        if (this.stock_check_id) {
          this.inventoryService
            .updateStockCountReceipt(this.stock_check_id, payload)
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
                this.router.navigateByUrl(
                  `/inventory/stock-check/detail/${res.data.updatedStockCountReceipt['id']}`,
                );
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        } else {
          this.inventoryService
            .createStockCountReceipt(payload)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.newStockCountReceipt)
              ) {
                this.message.success(
                  this.transloco.translate('create_success'),
                );

                this.router.navigateByUrl(
                  `/inventory/stock-check/detail/${res.data.newStockCountReceipt['id']}`,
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
    this.stockCheckForm.markAllAsTouched();
    if (!this.stockCheckForm.valid) return;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate(
        'inventory.stock_check.confirmed_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockCheckForm.value,
          ...this.stockCheckItemForm.value,
          status: 'completed',
        };

        if (this.stock_check_id) {
          this.inventoryService
            .updateStockCountReceipt(this.stock_check_id, payload)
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
                //   `/inventory/stock-check/detail/${res.data.updatedStockCountReceipt['id']}`,
                // );
                this.router.navigateByUrl(`/inventory/stock-check`);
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
        'inventory.stock_check.cancel_confirm',
      ),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const payload = {
          ...this.stockCheckForm.value,
          ...this.stockCheckItemForm.value,
        };

        if (this.stock_check_id) {
          this.inventoryService
            .removeStockCountReceipt(this.stock_check_id)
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
                this.router.navigateByUrl(`/inventory/stock-check`);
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
