import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IProductDetail,
  IReStockRequestBody,
  ProductTypeConstants,
} from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';
import { IRowData } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd';
import { ProductService } from '@bo/core/services/data';
import { finalize } from 'rxjs/operators';
import { IProductPriceFormValue } from '@bo/inventory/modals/prices-models';
import { generatePushId } from '@bo/core/utils';
import murmur from 'murmurhash-js';
import { BrandsDirective } from '@bo/shared/components/filters/select-filter/brands.directive';
import { CategoriesDirective } from '@bo/shared/components/filters/select-filter/categories.directive';
import { ProductAttributesDirective } from '@bo/shared/components/filters/select-filter/product-attributes.directive';
import { FileService } from '@bo/core/services/data/file.service';
import { AppContext } from '@bo/core/services/app-context.service';
import { isNonEmptyData } from '@bo/shared/utils/strings';

@Component({
  selector: 'be-product-edit',
  templateUrl: './product-edit.component.html',
  styleUrls: ['./product-edit.component.scss'],
})
export class ProductEditComponent implements OnInit, OnDestroy {
  isLoading = false;
  product_type: string = 'product';
  product_id: string;

  formProductDetail: FormGroup;
  formProductAttribute: FormGroup;
  formProductInventory: FormGroup;
  formProductUnit: FormGroup;
  formProductPriceList: FormGroup;
  formReStock: FormGroup;
  formProductDetailTitle: string;

  imagePreviews: string[] = [];
  previewVisible = false;
  previewImage: string = '';
  maxFiles = 10;

  multipleSelectedSite = false;
  isVisibleModalReStock = false;
  disableSaveAction = false;
  loadingSaveOnly_btn = false;
  loadingSaveAndPrint_btn = false;

  productDetail: IProductDetail = {
    id: null,
    name: '',
    code: '',
    type: '',
    barcode: '',
    images: null,
    sale_price: null,
    cost_price: null,
    variants: [],
    can_track_stock: false,
    product_variant_id: null,
  };

  bodyRequestReStock: IReStockRequestBody = {
    product_id: '',
    supplier_id: '',
    site_id: '',
    quantity: 0,
    cost: 0,
  };

  // inventories: any[];
  // product_sites: any[];
  // variants: any[];
  // product_units: any[];
  // product_attributes: any[];
  // product_attacheds: any[];
  // product_components: any[];

  get sites(): FormControl {
    return this.formReStock.get('product_site') as FormControl;
  }

  isVisiblePrinter = false;
  currentRowPrint: IRowData = {};

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private appContext: AppContext,
    private fileService: FileService,
    private productService: ProductService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private modalService: NzModalService,
    private header: HeaderService,
  ) {}

  ngOnInit(): void {
    this.product_id = this.route.snapshot.paramMap.get('productId');
    this.product_type = this.route.snapshot.queryParamMap.get('type');

    this.formProductDetail = this.createFormProduct();
    this.formReStock = this.createFormReStock();
    this.formProductAttribute = this.createFormAttribute();
    this.formProductInventory = this.createFormInventory();
    this.formProductUnit = this.createFormProductUnit();
    this.formProductPriceList = this.createFormProductPriceList();

    const product_type_key =
      ProductTypeConstants.getLabelKey(this.product_type) || 'product';
    this.header.title = 'product_info.title';
    this.formProductDetailTitle = this.transloco.translate(
      'product_info.' + product_type_key,
    );
    this.generateProductCode();
    if (this.product_id) {
      this.getProductInfo();
    }
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  private getProductInfo() {
    if (this.product_id && this.product_id != '') {
      this.productService
        .getProductDetail({
          id: this.product_id,
          site_id: this.appContext.user.company_id,
        })
        .subscribe(res => {
          if (res && res.error === 0 && isNonEmptyData(res.data)) {
            const product = res.data.product || {};
            const inventories = res.data.inventories || [];
            const product_sites = res.data.product_sites || [];
            const variants = res.data.variants || [];
            const product_attacheds = res.data.product_attacheds || [];
            const product_components = res.data.product_components || [];

            this.product_type = product.type || this.product_type;
            this.formProductDetailTitle = this.transloco.translate(
              'product_info.product_type.' + this.product_type,
            );
            this.imagePreviews = product.images;

            this.productDetail = {
              id: product.id,
              product_variant_id: product.product_variant_id,
              name: product.name,
              code: product.code,
              barcode: product.barcode,
              type: product.type,
              images: product.images,
              sale_price: Number(product.sale_price),
              cost_price: Number(product.cost_price),
              variants: [],
              can_track_stock: true,
            };
            this.formProductDetail.patchValue({
              id: product.id,
              product_variant_id: product.product_variant_id,
              name: product.name,
              code: product.code,
              barcode: product.barcode,
              type: product.type,
              category_id: product.category_id,
              brand_id: product.brand_id,
              tax_id: product.tax_id,
              cost_price: product.cost_price,
              sale_price: product.sale_price,
              stock_quantity: product.stock_quantity,
              label: product.label,
              images: product.images,
            });
            this.formProductInventory.patchValue({
              can_group_by_sub_code: product.can_group_by_sub_code,
              inventory_management_type: product.inventory_management_type,
              allow_negative_stock: product.allow_negative_stock,
              min_stock: product.min_stock,
              max_stock: product.max_stock,
              available_at_sites: product.available_at_sites,
            });

            // product attributes
            this.transformDataToFormAttributeValue(
              product.product_attributes || [],
            );

            // product units
            this.transformDataToFormUnitValue(product.product_units || []);

            // product price list
            this.transformDataToFormPriceListValue(product.price_list || []);
          } else if (res && res.msg) {
            console.log('------------------------------ create new product');
            this.message.error(this.transloco.translate(res.msg));
          }
        });
    } else {
      this.onAddUnit();
    }
  }

  handleSaveStockOnly(): void {
    if (this.formReStock.invalid) {
      return this.formReStock.markAllAsTouched();
    }
    this.disableSaveAction = true;
    this.loadingSaveOnly_btn = true;
    this.bodyRequestReStock = {
      product_id: this.productDetail.id,
      supplier_id: this.formReStock.value.product_supplier,
      site_id: this.formReStock.value.product_site,
      quantity: this.formReStock.value.product_quantity,
      cost: this.formReStock.value.product_supply_price,
    };
    // this.productDetailService.createReStock(this.bodyRequestReStock).subscribe({
    //   next: () => {},
    //   error: () => {
    //     this.message.error(this.transloco.translate('update_failed'));
    //     this.disableSaveAction = false;
    //   },
    //   complete: () => {
    //     this.message.success(this.transloco.translate('update_success'));
    //     this.disableSaveAction = false;
    //     this.loadingSaveOnly_btn = false;
    //     this.isVisibleModalReStock = false;
    //   },
    // });
  }

  handleSaveAndPrint(): void {
    if (this.formReStock.invalid) {
      return this.formReStock.markAllAsTouched();
    }
    this.disableSaveAction = true;
    this.loadingSaveAndPrint_btn = true;

    this.bodyRequestReStock = {
      product_id: this.productDetail.id,
      supplier_id: this.formReStock.value.product_supplier,
      site_id: this.formReStock.value.product_site,
      quantity: this.formReStock.value.product_quantity,
      cost: this.formReStock.value.product_supply_price,
    };
    // this.productDetailService.createReStock(this.bodyRequestReStock).subscribe({
    //   next: () => {},
    //   error: () => {
    //     this.message.error(this.transloco.translate('update_failed'));
    //     this.disableSaveAction = false;
    //   },
    //   complete: () => {
    //     this.message.success(this.transloco.translate('update_success'));
    //     this.disableSaveAction = false;
    //     this.loadingSaveAndPrint_btn = false;
    //     this.isVisiblePrinter = true;
    //     this.currentRowPrint = {
    //       _name: this.productDetail.product_name,
    //       _bar_code: this.productDetail.sku_barcode,
    //       _variants: this.productDetail.variants || '',
    //       _sale_price: this.productDetail.sale_price,
    //       _cost_price: this.productDetail.cost_price,
    //     };
    //   },
    // });
  }

  handleClosePrintBarcode() {
    this.isVisiblePrinter = false;
    this.currentRowPrint = {};
  }

  private createFormProduct() {
    return this.fb.group({
      product_variant_id: [null],
      name: [null, Validators.required],
      code: [null],
      barcode: [null],
      type: ['product', Validators.required],
      images: [[]],
      category_id: [null],
      brand_id: [null],
      cost_price: [null],
      sale_price: [null],
      stock_quantity: [null],
      tax_id: [null],
      label: [null],
    });
  }

  private createFormInventory() {
    return this.fb.group({
      can_group_by_sub_code: [null],
      inventory_management_type: [null],
      allow_negative_stock: [null],
      min_stock: [null],
      max_stock: [null],
      available_at_sites: [null],
    });
  }

  private createFormReStock() {
    return this.fb.group({
      product_quantity: [null, Validators.required],
      product_supplier: [null, Validators.required],
      product_supply_price: [null, Validators.required],
      product_site: [null, Validators.required],
    });
  }

  private createFormAttribute() {
    return this.fb.group({
      product_attributes: this.fb.array([]),
    });
  }

  get productAttributesFormArray() {
    return this.formProductAttribute.get('product_attributes') as FormArray;
  }

  transformDataToFormAttributeValue(attributes: any[]) {
    const product_attributes = Array.isArray(attributes)
      ? attributes.map(function(item) {
          return {
            id: item.id,
            name: item.name,
            values: item.values,
          };
        })
      : [];
    this.formProductAttribute.patchValue({
      product_attributes: product_attributes,
    });
    const formAttributesGroups = product_attributes.map(item =>
      this.fb.group({
        id: item.id,
        name: item.name,
        values: item.values,
      }),
    );
    const formAttributeArray = this.fb.array(formAttributesGroups);
    this.formProductAttribute.setControl(
      'product_attributes',
      formAttributeArray,
    );
  }

  onAttributeChanged(selected: { key: string; label: string }, index: number) {
    const formGroup = this.productAttributesFormArray.at(index) as FormGroup;
    const label = selected.label;
    const nameMatch = label.match(/^([^(]+)\s*\(/);
    const valuesMatch = label.match(/\(([^)]+)\)/);

    const name = nameMatch ? nameMatch[1].trim() : label;
    const valuesStr = valuesMatch ? valuesMatch[1].trim() : '';
    const valuesArray = valuesStr
      ? valuesStr.split(',').map(v => v.trim())
      : [];
    formGroup.patchValue({
      name,
      values: valuesArray, // bạn cần có thêm FormControl 'values' nếu chưa có
    });
  }

  private createFormProductUnit() {
    return this.fb.group({
      product_units: this.fb.array([]),
    });
  }

  get productUnitsFormArray() {
    return this.formProductUnit.get('product_units') as FormArray;
  }

  transformDataToFormUnitValue(units: any[]) {
    const product_units = Array.isArray(units)
      ? units.map(function(item) {
          return {
            id: item.id,
            name: item.name,
            conversion_value: item.conversion_value,
            sale_price: item.sale_price,
            price_after_tax: item.price_after_tax,
            is_base_unit: item.is_base_unit,
            can_sell_directly: item.can_sell_directly,
          };
        })
      : [];

    this.formProductUnit.patchValue({
      product_units: product_units,
    });
    const formUnitsGroups = product_units.map(item =>
      this.fb.group({
        id: item.id,
        name: item.name,
        conversion_value: item.conversion_value,
        sale_price: item.sale_price,
        price_after_tax: item.price_after_tax,
        is_base_unit: item.is_base_unit,
        can_sell_directly: item.can_sell_directly,
      }),
    );
    const formUnitArray = this.fb.array(formUnitsGroups);
    this.formProductUnit.setControl('product_units', formUnitArray);
  }

  showModalReStock(): void {
    this.isVisibleModalReStock = true;
  }

  handleCancel(): void {
    this.isVisibleModalReStock = false;
  }

  openPreview(imgUrl: string): void {
    this.previewImage = imgUrl;
    this.previewVisible = true;
  }

  beforeUploadImage = (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      this.message.warning(this.transloco.translate('only_allow_upload_image'));
      return false;
    }

    this.fileService.upload(file).subscribe({
      next: res => {
        // Giả sử server trả về đường dẫn ảnh
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const uploadedFiles =
            res && res.data && res.data['uploadFiles']
              ? res.data['uploadFiles']
              : [];

          if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
            const uploadedUrl = uploadedFiles[0]['urlPath'];
            if (uploadedUrl) {
              const control = this.formProductDetail.get('images');
              const currentImgs = control ? control.value : [];
              if (control) {
                control.setValue([...currentImgs, uploadedUrl]);
                this.imagePreviews.push(uploadedUrl);
              }
            }
          } else {
            this.message.error(this.transloco.translate('upload_failed'));
          }
        } else if (res && res.error && res.msg) {
          this.message.error(this.transloco.translate('upload_failed'));
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('upload_failed'));
      },
    });

    return false;
  };

  removeImage(index: number, event: MouseEvent): void {
    event.stopPropagation();
    this.imagePreviews.splice(index, 1);

    const imgsControl = this.formProductDetail.get('images');
    if (imgsControl) {
      const newImgs = [...imgsControl.value];
      newImgs.splice(index, 1);
      imgsControl.setValue(newImgs);
    }
  }

  generateProductCode() {
    const id = generatePushId();
    const product_code = murmur.murmur3(id);

    this.formProductDetail.patchValue({
      code: product_code,
    });
  }

  @ViewChild(BrandsDirective, { static: false })
  brandSelectDirective: BrandsDirective;
  isVisibleBrandForm = false;
  selectedBrand: any;
  onCreateBrand() {
    this.selectedBrand = null;
    this.isVisibleBrandForm = true;
  }
  onSaveBrandSuccessfully(result: any) {
    this.isVisibleBrandForm = false;
    // Load lai Brands
    if (this.brandSelectDirective && this.brandSelectDirective.reload) {
      this.brandSelectDirective.reload();
    }
  }
  onCancelBrand() {
    this.isVisibleBrandForm = false;
  }

  @ViewChild(CategoriesDirective, { static: false })
  categoriesSelectDirective: CategoriesDirective;
  isVisibleCategoryForm = false;
  selectedCategory: any;
  onCreateCategory() {
    this.selectedCategory = null;
    this.isVisibleCategoryForm = true;
  }
  onSaveCategorySuccessfully(result: any) {
    this.isVisibleCategoryForm = false;
    // Load lai Categorys
    if (
      this.categoriesSelectDirective &&
      this.categoriesSelectDirective.reload
    ) {
      this.categoriesSelectDirective.reload();
    }
  }
  onCancelCategory() {
    this.isVisibleCategoryForm = false;
  }

  @ViewChild(ProductAttributesDirective, { static: false })
  attributesSelectDirective: ProductAttributesDirective;

  isVisibleAttributeForm = false;
  selectedAttribute: any;
  onAddAttribute() {
    const attributeControl = this.fb.group({
      id: [null],
      name: [null],
      values: [null],
    });
    this.productAttributesFormArray.push(attributeControl);
  }
  onCreateAttribute() {
    this.selectedAttribute = null;
    this.isVisibleAttributeForm = true;
  }
  onSaveAttributeSuccessfully(result: any) {
    this.isVisibleAttributeForm = false;
    if (
      this.attributesSelectDirective &&
      this.attributesSelectDirective.reload
    ) {
      this.attributesSelectDirective.reload();
    }
  }
  onCancelAttribute() {
    this.isVisibleAttributeForm = false;
  }
  onRemoveAttribute(index: number) {
    this.productAttributesFormArray.removeAt(index);
  }

  onAddUnit() {
    const unitControl = this.fb.group({
      id: null,
      name: 'Cái',
      conversion_value: null,
      sale_price: 0,
      price_after_tax: 0,
      is_base_unit: false,
      can_sell_directly: false,
    });
    this.productUnitsFormArray.push(unitControl);
  }

  onSaveUnit(product_unit: IProductPriceFormValue) {
    // if (this.selectedProduct.index === -1) {
    //   this.productUnitsFormArray.push(this.productPriceToControl(product_price));
    // } else {
    //   const sectionControl = this.productUnitsFormArray.at(
    //     this.selectedProduct.index,
    //   );
    //   sectionControl.patchValue({ name: product_price.name });
    // }
  }
  onRemoveUnit(index: number) {
    this.productUnitsFormArray.removeAt(index);
  }

  onCancel() {
    this.router.navigate(['/inventory/products']);
  }

  private createFormProductPriceList() {
    return this.fb.group({
      price_list: this.fb.array([]),
    });
  }

  transformDataToFormPriceListValue(pricelist: any[]) {
    const price_list = Array.isArray(pricelist)
      ? pricelist.map(function(item) {
          return {
            id: item.id,
            price_id: item.price_id,
            price: item.price,
            is_default: item.is_default,
            is_main_product: item.is_main_product,
            product_variant_id: item.product_variant_id,
          };
        })
      : [];

    this.formProductPriceList.patchValue({
      price_list: price_list,
    });
    const formPriceListGroups = price_list.map(item =>
      this.fb.group({
        id: item.id,
        price_id: item.price_id,
        price: item.price,
        is_default: item.is_default,
        is_main_product: item.is_main_product,
        product_variant_id: item.product_variant_id,
      }),
    );
    const formPriceListArray = this.fb.array(formPriceListGroups);
    this.formProductPriceList.setControl('price_list', formPriceListArray);
  }
  get productPriceListFormArray() {
    return this.formProductPriceList.get('price_list') as FormArray;
  }
  isVisiblePriceListForm = false;
  onAddPriceList() {
    const pricelistControl = this.fb.group({
      id: [null],
      price_id: [''],
      price: [null, Validators.required],
      is_default: [null],
      is_main_product: [null],
      product_variant_id: [null],
    });
    this.productPriceListFormArray.push(pricelistControl);
  }
  onRemovePriceList(index: number) {
    this.productPriceListFormArray.removeAt(index);
  }

  onSubmit() {
    // this.formProductDetail.markAllAsTouched();
    // this.formProductAttribute.markAllAsTouched();
    // this.formProductUnit.markAllAsTouched();
    // this.formProductInventory.markAllAsTouched();
    // this.formProductPriceList.markAllAsTouched();

    if (!this.formProductDetail.valid) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa nhập đủ thông tin cho sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    if (!this.formProductAttribute.valid) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa nhập đủ thông tin thuộc tính sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    if (!this.formProductUnit.valid) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa nhập đủ thông tin đơn vị tính cho sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    if (!this.formProductInventory.valid) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa nhập đủ thông tin kho sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    if (!this.formProductPriceList.valid) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa nhập đủ thông tin bảng giá sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    const hasAttribute = this.productAttributesFormArray.value;
    if (!hasAttribute) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate(
          'Chưa thêm thuộc tính cho sản phẩm.',
        ),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    // Lấy thông tin khác của thuộc tính

    const hasBaseUnit = this.productUnitsFormArray.value.some(
      (unit: any) => unit.is_base_unit === true,
    );
    if (!hasBaseUnit) {
      this.modalService.warning({
        nzTitle: this.transloco.translate('message'),
        nzContent: this.transloco.translate('Chưa đặt đơn vị tính mặc định.'),
        nzOkText: this.transloco.translate('close'),
      });
      return;
    }
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('product.save_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.isLoading = true;
        const available_at_all_sites =
          !this.formProductInventory.value.available_at_sites ||
          this.formProductInventory.value.available_at_sites.length === 0;

        const cleanedPriceList = this.formProductPriceList.value.price_list.map(
          item => ({
            ...item,
            id: item.id === 'null' || item.id === '' ? null : item.id,
            price_id: item.price_id === null ? '' : item.price_id,
            is_main_product:
              item.is_main_product === null ? false : item.is_main_product,
            // product_variant_id: this.productDetail.product_variant_id
            //   ? this.productDetail.product_variant_id
            //   : this.productDetail.id,
          }),
        );
        const productDetail = { ...this.formProductDetail.value };
        if (!this.product_id) {
          delete productDetail.product_variant_id;
        }
        const product_attributes = this.formProductAttribute.value
          .product_attributes;
        const transformedAttributes = product_attributes.map(attr => {
          let values = attr.values;

          if (Array.isArray(values)) {
            // values là mảng
            if (typeof values[0] === 'object') {
              values = values.map(v => v.value);
            }
            // nếu là mảng string, giữ nguyên
          } else if (typeof values === 'object' && values !== null) {
            // values là object đơn
            values = [values.value];
          } else if (typeof values === 'string') {
            values = [values];
          } else {
            values = [];
          }

          return {
            id: attr.id,
            name: attr.name,
            values,
          };
        });

        const payload = {
          product: {
            available_at_all_sites: available_at_all_sites,
            location: null,
            description: '',
            stock_in_type: null,
            production_date: null,
            expiration_date: null,
            ...productDetail,
            ...this.formProductInventory.value,
            price_list: cleanedPriceList,
            type: this.product_type,
          },
          ...transformedAttributes,
          ...this.formProductUnit.value,
          // product_attributes: this.formProductAttribute.value,
          // product_units: this.formProductUnit.value,
        };

        console.log('-----------------------product data:', payload);
        console.log('-----------------------product_id:', this.product_id);

        if (this.product_id && this.product_id != null && this.product_id != "") {
          this.productService
            .updateProduct(this.product_id, payload)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              console.log(res.data);
              if (
                res &&
                res.error === 0 &&
                isNonEmptyData(res.data) &&
                isNonEmptyData(res.data.updatedProduct)
              ) {
                this.message.success(
                  this.transloco.translate('update_success'),
                );
                this.router.navigateByUrl(
                  `/inventory/products/detail/${res.data.updatedProduct['id']}`,
                );
              } else if (res && res.error && res.msg) {
                this.message.warning(this.transloco.translate(res.msg));
              }
            });
        } else {
          this.productService
            .createProduct(payload)
            .pipe(finalize(() => (this.isLoading = false)))
            .subscribe(res => {
              if (res && res.error === 0 && isNonEmptyData(res.data)) {
                this.message.success(
                  this.transloco.translate('create_success'),
                );
                this.router.navigateByUrl(
                  `/inventory/products/detail/${res.data.product['id']}`,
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
}
