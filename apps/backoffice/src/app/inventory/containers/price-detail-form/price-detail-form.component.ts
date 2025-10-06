import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PriceListService, InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { IProductPriceFormValue } from '@bo/inventory/modals/prices-models';
import { PricesFormBuilder } from '@bo/inventory/prices-form-builder';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { Subscription, Subject } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-price-detail-form',
  templateUrl: './price-detail-form.component.html',
  styleUrls: ['./price-detail-form.component.scss'],
})
export class PriceDetailFormComponent extends PricesFormBuilder
  implements OnInit, OnDestroy {
  price_list_id: string;
  isClone: boolean = false;

  createPriceForm: FormGroup;
  defaultProduct = this.fb.group({
    id: null,
    originalPrice: null,
    price: null,
    image: null,
    name: null,
  });

  isProductSectionDialog = false;
  resetNewForm: number;
  editId;

  isLoading = false;
  selectedProduct: { index: number; data: IProductPriceFormValue } = {
    index: -1,
    data: this.defaultProduct.value,
  };

  saveDraft$: Subscription;

  destroy$ = new Subject<void>();

  priceMethod: string = 'manual';

  priceMethods = [
    {
      value: 'manual',
      label: 'Nhập giá thủ công',
      desc: 'Tự thiết lập giá bán cho từng mặt hàng.',
    },
    {
      value: 'markup',
      label: 'Giá vốn + Tỷ lệ markup',
      desc: 'Cộng thêm một tỷ lệ phần trăm cố định.',
    },
    {
      value: 'fixed',
      label: 'Giá cố định theo mặt hàng',
      desc: 'Áp dụng một mức giá cố định cho tất cả mặt hàng.',
    },
    {
      value: 'quantity_based',
      label: 'Giá theo cấp số lượng',
      desc: 'Thay đổi theo số lượng mua hàng.',
    },
  ];

  constructor(
    protected fb: FormBuilder,
    private header: HeaderService,
    private priceService: PriceListService,
    private inventoryService: InventoryService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private modalService: NzModalService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    super(fb);
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnInit() {
    this.header.title = 'price_list';
    this.isLoading = true;

    this.createPriceForm = this.fb.group({
      code: [null, Validators.required],
      name: [null, Validators.required],
      start_date: null,
      end_date: null,
      avaiable_at_all_site: false,
      avaiable_at_sites: null,
      avaiable_with_customers: null,
      avaiable_with_all_customer: false,
      avaiable_with_employees: null,
      avaiable_with_all_employee: false,
      priceMethod: 'manual',
      isDiscountEnabled: null,
      giatridonhangtoithieu: null,
      quytacbosung: null,
      active: true,
      price_items: this.fb.array([], Validators.required),
    });

    this.price_list_id = this.route.snapshot.paramMap.get('id');
    if (this.price_list_id) {
      this.route.data.subscribe(data => {
        this.isClone = data.isClone;
      });
      this.priceService.getDetail(this.price_list_id).subscribe(res => {
        if (res) {
          const priceList = res.data;
          const priceItems = this.transformDataToFormValue(
            priceList['price_items'],
          );
          this.createPriceForm.patchValue(
            {
              code: priceList['code'],
              name: priceList['name'],
              start_date: priceList['start_date'],
              end_date: priceList['end_date'],
              avaiable_at_sites: null,
              avaiable_with_customers: null,
              avaiable_with_employees: null,
              priceMethod: null,
              isDiscountEnabled: null,
              giatridonhangtoithieu: null,
              quytacbosung: null,
              active: priceList['active'] || true,
              price_items: priceItems,
            },
            { emitEvent: false },
          );

          // Nếu productPriceToControl là hàm đồng bộ:
          const formGroups = priceItems.map(item =>
            this.productPriceToControl(item),
          );
          const formArray = this.fb.array(formGroups);
          this.createPriceForm.setControl('price_items', formArray);

          this.isLoading = false;
        }
      });
    }

    // Save bản draft khi có thay đổi product
    // this.saveDraft$ = this.menuForm.valueChanges
    //   .pipe(
    //     filter(() => !!this.id && this.menuForm.valid),
    //     skip(1),
    //     throttleTime(5000, asyncScheduler, { trailing: true }),
    //     switchMap(() => {
    //       const request: IMenuOrdering = this.transformFormValueToMenuOrdering();
    //       return this.menuOrderingService.saveDraft(request);
    //     }),
    //   )
    //   .subscribe();

    // this.menuForm.valueChanges
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe(formValue => {
    //     this.selectedProduct = (formValue.price_items || []).reduce(
    //       (acc, cur) => ({
    //         ...acc,
    //         [cur.id]: flattenDeep(cur.categories.map(c => c.price_items)),
    //       }),
    //       {},
    //     );
    //   });
  }

  transformDataToFormValue(priceItems: any[]): IProductPriceFormValue[] {
    if (!Array.isArray(priceItems)) {
      return [];
    }

    return priceItems.map(function(item) {
      return {
        product_id: item.product_id,
        price: item.price,
        originalPrice: item.originalPrice ? item.originalPrice : 0,
        name: item.product_name ? item.product_name : '',
        image: item.product_iamges ? item.product_iamges : '',
        notes: JSON.stringify(item.notes) === '{}' ? '' : String(item.notes),
      };
    });
  }

  get productsFormArray() {
    return this.createPriceForm.get('price_items') as FormArray;
  }

  onEditProduct(section, index: number) {
    this.selectedProduct = {
      index: index,
      data: section,
    };
    this.resetNewForm = Date.now();
    this.isProductSectionDialog = true;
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

  onSaveProduct(product_price: IProductPriceFormValue) {
    if (this.selectedProduct.index === -1) {
      this.productsFormArray.push(this.productPriceToControl(product_price));
    } else {
      const sectionControl = this.productsFormArray.at(
        this.selectedProduct.index,
      );
      sectionControl.patchValue({ name: product_price.name });
    }
  }

  onCancel() {
    this.router.navigate(['/inventory/price-list']);
  }

  onAfterCloseEditProductDialog() {
    this.selectedProduct = {
      index: -1,
      data: this.defaultProduct.value,
    };
  }

  getIsEditing(id: string, field: string) {
    return this.editId === `${id}-${field}`;
  }

  startEdit(id: string, field: string, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.editId = `${id}-${field}`;
  }

  onSubmit() {
    this.createPriceForm.markAllAsTouched();
    if (!this.createPriceForm.valid) return;

    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('price_list.save_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        //this.saveDraft$.unsubscribe();
        this.isLoading = true;
        //const formValue = this.createPriceForm.value;
        const {
          priceMethod,
          isDiscountEnabled,
          giatridonhangtoithieu,
          quytacbosung,
          ...formValue
        } = this.createPriceForm.value;

        formValue.avaiable_at_all_site =
          !formValue.avaiable_at_sites ||
          formValue.avaiable_at_sites.length === 0;
        formValue.avaiable_with_all_customer =
          !formValue.avaiable_with_customers ||
          formValue.avaiable_with_customers.length === 0;
        formValue.avaiable_with_all_employee =
          !formValue.avaiable_with_employees ||
          formValue.avaiable_with_employees.length === 0;

        if (this.price_list_id && !this.isClone) {
          this.priceService
            .update(this.price_list_id, formValue)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe({
              next: res => {
                if (res && res.error === 0 && isNonEmptyData(res.data)) {
                  this.message.success(
                    this.transloco.translate('save_success'),
                  );
                  this.router.navigate(['/inventory/price-list']);
                } else if (res && res.msg) {
                  this.message.warning(this.transloco.translate(res.msg));
                }
              },
              error: () => {
                this.message.error(this.transloco.translate('save_failed'));
              },
            });
        } else {
          this.priceService
            .create(formValue)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe({
              next: res => {
                if (res && res.error === 0 && isNonEmptyData(res.data)) {
                  this.message.success(
                    this.transloco.translate('save_success'),
                  );
                  this.router.navigate(['/inventory/price-list']);
                } else if (res && res.msg) {
                  this.message.warning(this.transloco.translate(res.msg));
                }
              },
              error: () => {
                this.message.error(this.transloco.translate('save_failed'));
              },
            });
        }
      },
      nzOnCancel: () => {},
    });
  }
}
