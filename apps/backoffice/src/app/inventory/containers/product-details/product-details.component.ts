import {
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  FormBuilder,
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
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { InventoryService, ProductService } from '@bo/core/services/data';
import { AppContext } from '@bo/core/services/app-context.service';
import { isNonEmptyData } from '@bo/shared/utils/strings';

@Component({
  selector: 'be-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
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
  isVisiblePrinter = false;

  productDetail: IProductDetail = {
    id: '',
    product_variant_id: '',
    name: '',
    code: '',
    type: '',
    barcode: '',
    images: null,
    sale_price: null,
    cost_price: null,
    variants: null,
    can_track_stock: false,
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
  price_list: any[];
  product_units: any[];
  product_attributes: any[];
  product_attacheds: any[];
  product_components: any[];
  currentRowPrint: any;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private appContext: AppContext,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
    private header: HeaderService,
    private productService: ProductService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.header.title = 'product_detail';
    this.product_id = this.route.snapshot.paramMap.get('productId');

    this.formProductDetail = this.createFormProduct();
    this.formProductInventory = this.createFormInventory();

    const product_type_key = ProductTypeConstants.getLabelKey(this.product_type) || 'product';
    this.header.title = 'product_info.title';
    this.formProductDetailTitle = this.transloco.translate(
      'product_info.' + product_type_key,
    );
    if (this.product_id) {
      this.getProductInfo();
    }
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  private isValidUUID(uuid: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }

  private getProductInfo() {
    this.productService
      .getProductDetail({
        id: this.product_id,
        site_id: this.appContext.user.company_id,
      })
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const product = res.data.product || {};
          this.product_type = product.type;
          this.imagePreviews = product.images;
          this.formProductDetailTitle = this.transloco.translate(
            'product_info.product_type.' + this.product_type,
          );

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
            variants: product.variants,
            can_track_stock: product.can_track_stock,
          };
          this.formProductDetail.patchValue({
            id: product.id,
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
            images: [[]],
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
          this.product_attributes = (product.product_attributes || []).map(
            attr => ({
              ...attr,
              values_string: attr.values.map(v => v.value).join(', '),
            }),
          );
          // product units
          this.product_units = product.product_units || [];

          // product price list
          this.price_list = product.price_list || [];
        } else if (res && res.msg) {
          this.message.error(this.transloco.translate(res.msg));
        }
      });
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
    this.inventoryService
      .createReStockOrder(this.bodyRequestReStock)
      .subscribe({
        next: () => {},
        error: () => {
          this.message.error(this.transloco.translate('update_failed'));
          this.disableSaveAction = false;
        },
        complete: () => {
          this.message.success(this.transloco.translate('update_success'));
          this.disableSaveAction = false;
          this.loadingSaveOnly_btn = false;
          this.isVisibleModalReStock = false;
        },
      });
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
    this.inventoryService
      .createReStockOrder(this.bodyRequestReStock)
      .subscribe({
        next: () => {},
        error: () => {
          this.message.error(this.transloco.translate('update_failed'));
          this.disableSaveAction = false;
        },
        complete: () => {
          this.message.success(this.transloco.translate('update_success'));
          this.disableSaveAction = false;
          this.loadingSaveAndPrint_btn = false;
          this.isVisiblePrinter = true;
          this.currentRowPrint = {
            _name: this.productDetail.name,
            _bar_code: this.productDetail.barcode,
            _variants: this.productDetail.variants || '',
            _sale_price: this.productDetail.sale_price,
            _cost_price: this.productDetail.cost_price,
          };
        },
      });
  }

  handleClosePrintBarcode() {
    this.isVisiblePrinter = false;
    this.currentRowPrint = {};
  }

  private createFormProduct() {
    return this.fb.group({
      name: [{ value: null, disabled: true }],
      code: [{ value: null, disabled: true }],
      barcode: [{ value: null, disabled: true }],
      type: [{ value: 'product', disabled: true }],
      images: [[]],
      category_id: [{ value: null, disabled: true }],
      brand_id: [{ value: null, disabled: true }],
      cost_price: [{ value: null, disabled: true }],
      sale_price: [{ value: null, disabled: true }],
      stock_quantity: [{ value: null, disabled: true }],
      tax_id: [{ value: null, disabled: true }],
      label: [{ value: null, disabled: true }],
    });
  }

  private createFormInventory() {
    return this.fb.group({
      can_group_by_sub_code: [{ value: null, disabled: true }],
      inventory_management_type: [{ value: null, disabled: true }],
      allow_negative_stock: [{ value: null, disabled: true }],
      min_stock: [{ value: null, disabled: true }],
      max_stock: [{ value: null, disabled: true }],
      available_at_sites: [{ value: null, disabled: true }],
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

  onCancel() {
    this.router.navigate(['/inventory/products']);
  }

  onEdit() {
    this.router.navigate(['/inventory/products/update/' + this.product_id]);
  }
}
