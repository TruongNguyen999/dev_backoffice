import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IProductListRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { INVENTORY_IDS } from '@bo/inventory/constants/inventory';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToBooleanOrNull,
  stringToNumber,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Subject } from 'rxjs';
import { finalize, switchMap, takeUntil, tap } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-product-stocks',
  templateUrl: './product-stocks.component.html',
  styleUrls: ['./product-stocks.component.scss'],
})
export class ProductStocksComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  readonly reportId = INVENTORY_IDS.PRODUCT_LIST;

  isLoading = false;
  isExporting = false;
  @ViewChild('renderCellDetail', { static: true })
  renderCellDetail: TemplateRef<ICellContext>;
  @ViewChild('renderCellActions', { static: true })
  renderCellActions: TemplateRef<ICellContext>;

  filterForm: FormGroup;

  get categories() {
    return this.filterForm.get('categories') as FormControl;
  }

  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  destroyed$ = new Subject<void>();
  page = 1;

  isVisibleModal = false;
  currentRowPrint: IRowData = {};
  recipe = null;
  isFetchingRecipe = false;
  isVisible = false;
  selectedProductName = null;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'inventory.product';
    this.filterForm = this.fb.group({
      products: null,
      sites: null,
      categories: null,
      active: null,
      lower_stock: [false, Validators.required],
      out_of_stock: [false, Validators.required],
    });
    this.allColumns = this.getAllColumns();

    this.filterForm.get('lower_stock').valueChanges.subscribe(isLowerStock => {
      if (isLowerStock) {
        this.filterForm.patchValue(
          {
            out_of_stock: false,
          },
          {
            emitEvent: false,
          },
        );
      }
    });
    this.filterForm.get('out_of_stock').valueChanges.subscribe(isOutOfStock => {
      if (isOutOfStock) {
        this.filterForm.patchValue(
          {
            lower_stock: false,
          },
          {
            emitEvent: false,
          },
        );
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
    this.header.title = '';
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { page = 1 } = query;
    const {
      products,
      sites,
      categories,
      active,
      lower_stock,
      out_of_stock,
    } = query;

    page = stringToNumber(page);

    const pendingValue = {
      products: stringToArrayOrNull(products),
      sites: stringToArrayOrNull(sites),
      categories,
      active: stringToBooleanOrNull(active),
      lower_stock: stringToBooleanOrNull(lower_stock),
      out_of_stock: stringToBooleanOrNull(out_of_stock),
    };

    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  onSubmit() {
    this.updateLocationAndState({ ...this.buildRequestBody(), page: 1 });
  }

  getReportData(body?: IProductListRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  goToPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReport(request: IProductListRequestBody, page = 1) {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.inventoryService
      .getProductStock<IRowData>({
        ...request,
        page,
        size: this.pageSize,
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
        this.page = page;
      });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('inventory.product'),
      file_name: this.transloco.translate('inventory.product.filename'),
      sheet_name: this.transloco.translate('inventory.product.filename'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(
            columns,
            this.allColumns,
            this.transloco,
          ).filter(c => c.name !== '_action');
          return this.inventoryService.downloadProductStock({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols,
                },
              ],
            },
          });
        }),
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false)),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  modifyRecipe(recipe) {
    return recipe.map(i => ({
      ...i,
      children: this.modifyRecipe(i.children),
      expanded: true,
    }));
  }

  onShowRecipe(row: IRowData) {
    this.isFetchingRecipe = true;
    this.isVisible = true;
    this.recipe = null;
    this.selectedProductName = null;
    this.inventoryService
      .getRecipe({ id: row.id })
      .pipe(finalize(() => (this.isFetchingRecipe = false)))
      .subscribe(recipe => {
        this.recipe = this.modifyRecipe(recipe.children);
        this.selectedProductName = recipe.title;
      });
  }

  handleCancelModal() {
    this.isVisible = false;
    this.isFetchingRecipe = false;
  }

  onOpenPrintBarcode(row: IRowData) {
    this.isVisibleModal = true;
    this.currentRowPrint = row;
  }

  onClosePrintBarcode() {
    this.isVisibleModal = false;
    this.currentRowPrint = {};
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId =>
        this.employeeService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId,
        ),
      ),
    );
  }

  private buildRequestBody(formValue?: any): IProductListRequestBody {
    const value = formValue || this.filterForm.value;
    const {
      products,
      sites,
      categories,
      active,
      lower_stock,
      out_of_stock,
    } = value;

    return {
      products,
      sites,
      categories: categories ? [categories] : null,
      active,
      lower_stock,
      out_of_stock,
    } as IProductListRequestBody;
  }

  private updateLocationAndState(body: IProductListRequestBody) {
    const query = this.mergeQuery(body, [
      'products',
      'sites',
      'categories',
      'active',
      'lower_stock',
      'out_of_stock',
      'page',
    ]);
    ['sites', 'products', 'categories'].forEach(key => {
      query[key] = arrayToStringOrNull(body[key]);
    });

    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'image',
        key: 'image',
        dataType: TABLE_DATA_TYPES.IMAGE,
        defaultShow: true,
      },
      {
        title: 'product_name',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellDetail,
        defaultShow: true,
      },
      {
        title: 'variant',
        key: 'variant',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'sku_barcode',
        key: 'bar_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'product_code',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'unit',
        key: 'unit',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'tax',
        key: 'taxes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'retail_price',
        key: 'price',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'product_categories',
        key: 'category_names',
        dataType: TABLE_DATA_TYPES.TAG,
        defaultShow: true,
      },
      {
        title: 'stock_on_hand',
        key: 'stock_on_hand_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'allocated',
        key: 'allocated_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'available',
        key: 'available_qty',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'action',
        key: 'action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        align: 'center',
        templateRef: this.renderCellActions,
        defaultShow: true,
      },
    ];
  }
}
