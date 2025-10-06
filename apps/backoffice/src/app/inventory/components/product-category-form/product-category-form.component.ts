import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';
import { isEmpty } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-product-category-form',
  templateUrl: './product-category-form.component.html',
  styleUrls: ['./product-category-form.component.scss'],
})
export class ProductCategoryFormComponent implements OnInit {
  @Input() isVisible = false;
  @Input() selectedCategory;
  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();

  isLoading = false;
  formCategoryGroup: FormGroup;

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private productService: ProductService,
  ) {
    this.formCategoryGroup = this.fb.group({
      id: [null],
      code: ['', Validators.required],
      name: ['', Validators.required],
      parent_id: [null],
      active: [1],
      available_at_sites: [null],
    });
  }
  ngOnInit(): void { }

  handleCancel() {
    this.formCategoryGroup.reset();
    this.onCancel.emit();
  }

  onAfterOpen() {
    if (this.selectedCategory && this.selectedCategory.id) {
      this.isLoading = true;
      this.productService
        .getProductCategoriesDetail(this.selectedCategory.id)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(res => {
          if (res && res.data) {
            const category = res.data.ProductCategory || {};
            this.formCategoryGroup.patchValue({
              id: category['id'],
              name: category['name'],
              code: category['code'],
              active: category['active'],
              parent_id: category['parent_id'],
              available_at_sites: category['available_at_sites'],
            });
          } else if (res && res.error && res.msg) {
            this.message.error(this.transloco.translate(res.msg));
          }
        });
    }
  }

  onSaveCategory() {
    if (this.formCategoryGroup.invalid) return;
    this.isLoading = true;
    let body = this.formCategoryGroup.value;
    body.available_at_all_sites = isEmpty(body.available_at_sites) ? true : false;
    if (this.selectedCategory && this.selectedCategory.id) {
      this.productService
        .updateProductCategories(this.selectedCategory.id, body)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(
          res => {
            if (res && res.data) {
              this.message.success(this.transloco.translate('update_success'));
              this.onSave.emit('success');
              this.onCancel.emit();
            } else if (res && res.error && res.msg) {
              this.message.error(this.transloco.translate(res.msg));
            }
          },
          () => {
            this.message.error(this.transloco.translate('update_failed'));
          },
        );
    } else {
      this.productService
        .createProductCategories(body)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(
          res => {
            if (res && res.data) {
              this.message.success(this.transloco.translate('create_success'));
              this.onSave.emit(res.data);  // Pass response data to parent
              this.onCancel.emit();
            } else if (res && res.error && res.msg) {
              this.message.error(this.transloco.translate(res.msg));
            }
          },
          () => {
            this.message.error(this.transloco.translate('update_failed'));
          },
        );
    }
  }
}
