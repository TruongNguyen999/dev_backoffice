import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { ImageService } from '@bo/core/services/image.service';
import { IntegrationFormBuilder } from '@bo/integration/form-builder';
import {
  ICategoryFormValue,
  IProductFormValue,
} from '@bo/integration/models/section';
import { cloneDeep, uniqBy } from 'lodash-es';
import { distinct } from 'rxjs/operators';

@Component({
  selector: 'be-edit-category-form-dialog',
  templateUrl: './edit-category-form-dialog.component.html',
  styleUrls: ['./edit-category-form-dialog.component.scss'],
})
export class EditCategoryFormDialogComponent extends IntegrationFormBuilder
  implements OnInit {
  @Input() isVisible = false;
  @Output() onCancel = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();
  @Output() onSave = new EventEmitter<ICategoryFormValue>();

  @Input() get defaultValue() {
    return this._defaultValue;
  }

  set defaultValue(value: ICategoryFormValue) {
    this._defaultValue = value;
    if (this.categoryForm) {
      this.categoryForm.patchValue(value);

      this.productsFormArray.clear();
      value.products.forEach(serviceHour => {
        this.productsFormArray.push(this.productToControl(serviceHour));
      });
    }
  }
  private _defaultValue: ICategoryFormValue = {
    name: null,
    products: [],
    id: null,
    isSpecial: false,
  };

  @Input() get allProductsInCurrentSection() {
    return this._allProductsInCurrentSection;
  }

  set allProductsInCurrentSection(value: IProductFormValue[]) {
    this._allProductsInCurrentSection = value;
    if (this.categoryForm) {
      const formValue = this.categoryForm.value;
      this.allProducts = uniqBy([...formValue.products, ...value], 'id');
    }
  }

  private _allProductsInCurrentSection = [];

  get productsFormArray() {
    return this.categoryForm.get('products') as FormArray;
  }

  readonly defaultSelectedProduct = {
    index: -1,
    data: {
      id: null,
      available: false,
      price: 0,
      originalPrice: 0,
      name: null,
      image: null,
      optionGroups: [],
      suggestedProductIds: [],
    },
  };
  allProducts = [];
  isLoading = false;
  isVisibleProductForm = false;
  selectedProduct: { index: number; data: IProductFormValue } = cloneDeep(
    this.defaultSelectedProduct,
  );
  isSubmitting = false;
  isUploadingImageById = {};
  categoryForm: FormGroup;
  editId;

  constructor(protected fb: FormBuilder, private imageService: ImageService) {
    super(fb);
  }

  getOptionGroupFormArray(productControl: AbstractControl) {
    return productControl.get('optionGroups') as FormArray;
  }

  getModifierFormArray(optionGroupControl: AbstractControl) {
    return optionGroupControl.get('modifiers') as FormArray;
  }

  getIsEditing(id: string, field: string) {
    return this.editId === `${id}-${field}`;
  }

  ngOnInit() {
    this.categoryForm = this.categoryToControl({
      id: null,
      name: null,
      products: [],
      isSpecial: false,
    });

    this.categoryForm.valueChanges.pipe(distinct()).subscribe(formValue => {
      this.allProducts = uniqBy(
        [...this.allProductsInCurrentSection, ...formValue.products],
        'id',
      );
    });
  }

  onAfterCloseProductFormDialog() {
    this.selectedProduct = cloneDeep(this.defaultSelectedProduct);
  }

  onSubmit() {
    if (this.categoryForm.invalid) return;
    this.onSave.emit(this.categoryForm.value);
    this.onCancel.emit();
  }

  startEdit(id: string, field: string, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.editId = `${id}-${field}`;
  }

  onAddProduct() {
    this.selectedProduct = {
      index: -1,
      data: {
        id: null,
        available: false,
        price: 0,
        originalPrice: 0,
        name: null,
        image: null,
        optionGroups: [],
        suggestedProductIds: [],
      },
    };
    this.isVisibleProductForm = true;
  }

  onEditProduct(product: IProductFormValue, index: number) {
    this.selectedProduct = {
      index: index,
      data: product,
    };
    this.isVisibleProductForm = true;
  }

  onDeleteProduct(index: number) {
    this.productsFormArray.removeAt(index);
  }

  saveProduct(product: IProductFormValue) {
    if (this.selectedProduct.index === -1) {
      this.productsFormArray.push(this.productToControl(product));
    } else {
      const productControl = this.productsFormArray.at(
        this.selectedProduct.index,
      );
      productControl.patchValue(product);

      const optionGroupsFormArray = this.getOptionGroupFormArray(
        productControl,
      );
      optionGroupsFormArray.clear();
      product.optionGroups.forEach(og =>
        optionGroupsFormArray.push(this.optionGroupToControl(og)),
      );
    }
  }

  async onChangeImage(control: AbstractControl, $event: Event) {
    const element = $event.target as HTMLInputElement;
    const file = element.files[0];

    const productId = control.get('id').value;
    this.isUploadingImageById = {
      ...this.isUploadingImageById,
      [productId]: true,
    };
    const { url } = await this.imageService.uploadImage(file);
    control.patchValue({ image: url });
    this.isUploadingImageById = {
      ...this.isUploadingImageById,
      [productId]: false,
    };
  }

  onClickProductImage(inputEl: HTMLInputElement) {
    inputEl.click();
  }
}
