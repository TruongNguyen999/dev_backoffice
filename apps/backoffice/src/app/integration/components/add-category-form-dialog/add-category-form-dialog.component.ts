import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { StorageKey, StorageService } from '@bo/core/services';
import { InventoryService } from '@bo/core/services/data';
import { IntegrationFormBuilder } from '@bo/integration/form-builder';
import { ICategoryFormValue } from '@bo/integration/models/section';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { combineLatest, of } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';

@Component({
  selector: 'be-add-category-form-dialog',
  templateUrl: './add-category-form-dialog.component.html',
  styleUrls: ['./add-category-form-dialog.component.scss'],
})
export class CategoryFormDialogComponent extends IntegrationFormBuilder
  implements OnInit {
  @Input() isVisible = false;
  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter<ICategoryFormValue>();

  isLoading = false;

  categoryForm: FormGroup;

  constructor(
    protected fb: FormBuilder,
    private storage: StorageService,
    private modalService: NzModalService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
  ) {
    super(fb);
  }

  ngOnInit() {
    this.categoryForm = this.categoryToControl({
      id: null,
      name: null,
      products: [],
      isSpecial: false,
    });
  }

  resetForm() {
    this.categoryForm.patchValue({
      id: null,
      name: null,
    });
  }

  cancelDialog() {
    this.resetForm();
    this.onCancel.emit();
  }

  onSubmit() {
    this.categoryForm.markAllAsTouched();
    if (!this.categoryForm.valid) return;

    const formValue = this.categoryForm.value;
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('integration.fill_product_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        this.storage
          .get(StorageKey.CacheOptions)
          .pipe(
            switchMap(cache =>
              combineLatest([
                of(cache),
                this.inventoryService.getProductsByCategory([formValue.id]),
              ]),
            ),
            finalize(() => (this.isLoading = false)),
          )
          .subscribe(([cache, products]) => {
            this.onSave.emit({
              ...formValue,
              name: cache[formValue.id],
              products: products
                .filter(p => p.type === 'product')
                .map(p => ({
                  id: p.id,
                  available: true,
                  image: p.image_url,
                  name: p.name,
                  originalPrice: p.price || 0,
                  price: p.price || 0,
                  optionGroups: Object.entries(p.option_groups || {}).map(
                    ([key, value]) => ({
                      id: key,
                      name: value.name,
                      modifiers: value.items.map(i => ({
                        id: i.id,
                        price: i.price || 0,
                        name: i.name,
                        image: i.image_url,
                        available: true,
                      })),
                    }),
                  ),
                })),
            });
            this.cancelDialog();
          });
      },
      nzOnCancel: () => {
        this.storage.get(StorageKey.CacheOptions).subscribe(cache => {
          this.onSave.emit({ ...formValue, name: cache[formValue.id] });
          this.cancelDialog();
        });
      },
    });
  }
}
