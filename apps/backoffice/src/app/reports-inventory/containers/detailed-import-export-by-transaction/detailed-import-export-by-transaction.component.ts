import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IApiResponse } from '@bo/core/models';
import { ReferenceService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { AppContext } from '../../../core/services/app-context.service';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { ProductService } from '../../../core/services/data/product.service';
import { SiteService } from '../../../core/services/data/site.service';
import { HeaderService } from '../../../core/services/header.service';
import { formatDate } from '../../../shared/utils/format-date';
import {
  DetailedImportExportByTransactionItemDto,
  DetailedImportExportByTransactionRequestDto,
  DetailedImportExportByTransactionResponseDto,
} from '../../models/detailed-import-export-by-transaction.model';

@Component({
  selector: 'app-detailed-import-export-by-transaction',
  templateUrl: './detailed-import-export-by-transaction.component.html',
  styleUrls: ['./detailed-import-export-by-transaction.component.scss'],
})
export class DetailedImportExportByTransactionComponent
  implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();
  filterForm: FormGroup;
  tableData = [];
  isLoading = false;
  isExporting = false;

  // Summary properties
  totalImportValue = 0;
  totalExportValue = 0;
  totalImportQuantity = 0;
  totalExportQuantity = 0;

  // Properties for be-core-table
  itemColumns = [];
  columns = [];
  reportId = 'detailed-import-export-by-transaction-report';
  rows = [];
  rowTotal = 0;
  numberOfRows = 10;
  pageSize = 10;
  page = 1;
  tableTitle = '';

  // Sorting properties
  sortField = 'transaction_date';
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  // Pagination properties
  totalItems = 0;
  currentPage = 1;
  pagination: { pageIndex: number; pageSize: number; total: number } = {
    pageIndex: 1,
    pageSize: 10,
    total: 0,
  };

  // Options for select dropdowns
  siteOptions: { label: string; value: string }[] = [];
  warehouseOptions: { label: string; value: string }[] = [];
  categoryOptions: { label: string; value: string }[] = [];
  productOptions: { label: string; value: string }[] = [];
  partnerTypeOptions: { label: string; value: string }[] = [
    {
      label: this.transloco.translate('reports_inventory.all_partner_types'),
      value: null,
    },
    {
      label: this.transloco.translate('reports_inventory.supplier'),
      value: 'supplier',
    },
    {
      label: this.transloco.translate('reports_inventory.customer'),
      value: 'customer',
    },
  ];
  transactionTypeOptions: { label: string; value: string }[] = [
    {
      label: this.transloco.translate(
        'reports_inventory.all_transaction_types',
      ),
      value: null,
    },
    {
      label: this.transloco.translate('reports_inventory.import'),
      value: 'import',
    },
    {
      label: this.transloco.translate('reports_inventory.export'),
      value: 'export',
    },
  ];
  documentTypeOptions: { label: string; value: string }[] = [];

  // Lưu trữ tất cả các loại chứng từ để sử dụng khi lọc
  private allDocumentTypes: { label: string; value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private headerService: HeaderService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private siteService: SiteService,
    private referenceService: ReferenceService,
    private productService: ProductService,
  ) {
    this.filterForm = this.fb.group({
      sites: [null],
      dateRange: [null],
      warehouses: [null],
      partnerType: [null],
      transactionType: [null],
      documentType: [null],
      categories: [null],
      products: [null],
    });

    this.initAllDocumentTypes();
  }

  initAllDocumentTypes(): void {
    this.allDocumentTypes = [
      {
        label: 'reports_inventory.all_document_types',
        value: null,
      },
      { label: 'reports_inventory.sale', value: 'sale_order' },
      { label: 'reports_inventory.sale_return', value: 'sale_return' },
      { label: 'reports_inventory.sale_cancel', value: 'sale_cancel' },
      {
        label: 'reports_inventory.stock_transfer_internal',
        value: 'stock_transfer_internal',
      },
      {
        label: 'reports_inventory.stock_transfer_external',
        value: 'stock_transfer',
      },
      { label: 'reports_inventory.stock_receipt', value: 'stock_receipt' },
      {
        label: 'reports_inventory.stock_issue_supplier',
        value: 'stock_issue_supplier',
      },
      { label: 'reports_inventory.stock_issue', value: 'stock_issue' },
      { label: 'reports_inventory.stock_check', value: 'stock_check' },
    ];

    this.documentTypeOptions = [...this.allDocumentTypes];
  }

  ngOnInit(): void {
    const title = this.transloco.translate(
      'reports_inventory.detailed_import_export_by_transaction_report',
    );
    this.headerService.setTitle(title);
    this.tableTitle = title;

    this.itemColumns = this.getColumns();
    this.columns = this.itemColumns;

    this.loadSiteOptions();
    this.loadWarehouseOptions();
    this.loadCategoryOptions();
    this.loadProductOptions();

    this.page = 1;
    this.pageSize = 10;
    this.sortField = 'transaction_date';
    this.sortOrder = 'DESC';

    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);

    this.listenToTransactionTypeChanges();

    this.onSubmit();
  }

  listenToTransactionTypeChanges(): void {
    this.transactionType.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.updateDocumentTypeOptions(value);
      });

    this.updateDocumentTypeOptions(this.transactionType.value);
  }

  updateDocumentTypeOptions(transactionType: string): void {
    const validDocumentTypes = [
      'sale_order',
      'sale_return',
      'sale_cancel',
      'stock_transfer_internal',
      'stock_transfer',
      'stock_receipt',
      'stock_issue_supplier',
      'stock_issue',
      'stock_check',
    ];

    if (transactionType === 'import') {
      const importDocTypes = [
        'sale_return',
        'sale_cancel',
        'stock_receipt',
        'stock_transfer_internal',
        'stock_transfer',
        'stock_check',
      ];
      this.documentTypeOptions = [
        ...this.allDocumentTypes.filter(
          option => !option.value || importDocTypes.includes(option.value),
        ),
      ];

      if (this.documentType.value && Array.isArray(this.documentType.value)) {
        const validDocTypes = this.documentType.value.filter(
          type =>
            importDocTypes.includes(type) && validDocumentTypes.includes(type),
        );
        this.documentType.setValue(validDocTypes.length ? validDocTypes : null);
      } else if (
        this.documentType.value &&
        typeof this.documentType.value === 'string'
      ) {
        const isValid =
          importDocTypes.includes(this.documentType.value) &&
          validDocumentTypes.includes(this.documentType.value);
        this.documentType.setValue(isValid ? this.documentType.value : null);
      } else {
        this.documentType.setValue(null);
      }
    } else if (transactionType === 'export') {
      const exportDocTypes = [
        'sale_order',
        'stock_issue',
        'stock_issue_supplier',
        'stock_transfer_internal',
        'stock_transfer',
        'stock_check',
      ];
      this.documentTypeOptions = [
        ...this.allDocumentTypes.filter(
          option => !option.value || exportDocTypes.includes(option.value),
        ),
      ];

      if (this.documentType.value && Array.isArray(this.documentType.value)) {
        const validDocTypes = this.documentType.value.filter(
          type =>
            exportDocTypes.includes(type) && validDocumentTypes.includes(type),
        );
        this.documentType.setValue(validDocTypes.length ? validDocTypes : null);
      } else if (
        this.documentType.value &&
        typeof this.documentType.value === 'string'
      ) {
        const isValid =
          exportDocTypes.includes(this.documentType.value) &&
          validDocumentTypes.includes(this.documentType.value);
        this.documentType.setValue(isValid ? this.documentType.value : null);
      } else {
        this.documentType.setValue(null);
      }
    } else {
      this.documentTypeOptions = [
        ...this.allDocumentTypes.filter(
          option => !option.value || validDocumentTypes.includes(option.value),
        ),
      ];

      if (this.documentType.value && Array.isArray(this.documentType.value)) {
        const validDocTypes = this.documentType.value.filter(type =>
          validDocumentTypes.includes(type),
        );
        if (validDocTypes.length !== this.documentType.value.length) {
          this.documentType.setValue(
            validDocTypes.length ? validDocTypes : null,
          );
        }
      } else if (
        this.documentType.value &&
        typeof this.documentType.value === 'string'
      ) {
        const isValid = validDocumentTypes.includes(this.documentType.value);
        if (!isValid) {
          this.documentType.setValue(null);
        }
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  get warehouses(): FormControl {
    return this.filterForm.get('warehouses') as FormControl;
  }

  get partnerType(): FormControl {
    return this.filterForm.get('partnerType') as FormControl;
  }

  get transactionType(): FormControl {
    return this.filterForm.get('transactionType') as FormControl;
  }

  get documentType(): FormControl {
    return this.filterForm.get('documentType') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }

  loadSiteOptions(): void {
    this.siteService
      .getAllSite({ include_inactive: false, ignore_accessibility: false })
      .pipe(
        takeUntil(this.destroy$),
        map((response: IApiResponse<{ Sites: any[]; meta: any }>) => {
          if (
            response &&
            response.data &&
            response.data.Sites &&
            Array.isArray(response.data.Sites)
          ) {
            return response.data.Sites.map(site => ({
              label: site.name,
              value: site.id,
            }));
          }
          return [];
        }),
      )
      .subscribe(
        sites => {
          this.siteOptions = [
            {
              label: this.transloco.translate('reports_inventory.all_sites'),
              value: null,
            },
            ...sites,
          ];
        },
        error => {
          console.error('Error loading sites:', error);
          this.siteOptions = [
            {
              label: this.transloco.translate('reports_inventory.all_sites'),
              value: null,
            },
          ];
        },
      );
  }

  loadWarehouseOptions(): void {
    this.inventoryService
      .getWarehouses<{ id: string; name: string }>()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        warehouses => {
          this.warehouseOptions = [
            {
              label: this.transloco.translate(
                'reports_inventory.all_warehouses',
              ),
              value: null,
            },
            ...(warehouses.data.warehouses
              ? warehouses.data.warehouses
              : []
            ).map(warehouse => ({
              label: warehouse.name,
              value: warehouse.id,
            })),
          ];
        },
        error => {
          console.error('Error loading warehouses:', error);
          this.warehouseOptions = [
            {
              label: this.transloco.translate(
                'reports_inventory.all_warehouses',
              ),
              value: null,
            },
          ];
        },
      );
  }

  loadCategoryOptions(): void {
    const companyId = this.appContext.companyId$;
    if (!companyId) {
      console.error('Company ID not found');
      this.categoryOptions = [
        {
          label: this.transloco.translate('reports_inventory.all_categories'),
          value: null,
        },
      ];
      return;
    }

    this.referenceService
      .getProductCategories({})
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        categories => {
          this.categoryOptions = [
            {
              label: this.transloco.translate(
                'reports_inventory.all_categories',
              ),
              value: null,
            },
            ...(categories.data &&
            Array.isArray(categories.data.ProductCategories)
              ? categories.data.ProductCategories.map(category => ({
                  label: category.name,
                  value: category.id,
                }))
              : []),
          ];
        },
        error => {
          console.error('Error loading categories:', error);
          this.categoryOptions = [
            {
              label: this.transloco.translate(
                'reports_inventory.all_categories',
              ),
              value: null,
            },
          ];
        },
      );
  }

  loadProductOptions(): void {
    this.productService
      .getProductList({})
      .pipe(
        takeUntil(this.destroy$),
        map((response: IApiResponse<{ Products: any[]; meta: any }>) => {
          if (
            response &&
            response.data &&
            response.data.Products &&
            Array.isArray(response.data.Products)
          ) {
            return response.data.Products.map(product => ({
              label: product.name,
              value: product.id,
            }));
          }
          return [];
        }),
      )
      .subscribe(
        products => {
          this.productOptions = [
            {
              label: this.transloco.translate('reports_inventory.all_products'),
              value: null,
            },
            ...products,
          ];
        },
        error => {
          console.error('Error loading products:', error);
          this.productOptions = [
            {
              label: this.transloco.translate('reports_inventory.all_products'),
              value: null,
            },
          ];
        },
      );
  }

  onSubmit(): void {
    if (this.isLoading) return;
    this.isLoading = true;

    const request = this.buildReportRequest();

    console.debug(
      'Detailed import export by transaction report request:',
      request,
    );

    this.inventoryService
      .getDetailedImportExportByTransaction(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: DetailedImportExportByTransactionResponseDto) => {
          this.isLoading = false;
          console.debug(
            'Detailed import export by transaction report response:',
            response,
          );

          if (response && response.items && response.items.length > 0) {
            this.tableData = this.processReportData(response.items);

            if (response.summary) {
              this.totalImportValue = response.summary.total_import_value || 0;
              this.totalExportValue = response.summary.total_export_value || 0;
              this.totalImportQuantity =
                response.summary.total_import_quantity || 0;
              this.totalExportQuantity =
                response.summary.total_export_quantity || 0;
            } else {
              this.calculateSummary();
            }

            if (response.pagination) {
              this.totalItems = response.pagination.total || 0;
              this.currentPage = response.pagination.page || 1;
              this.pageSize = response.pagination.limit || 10;
            } else {
              this.totalItems = this.tableData.length;
              this.currentPage = 1;
            }

            this.pagination = {
              pageIndex: this.currentPage,
              pageSize: this.pageSize,
              total: this.totalItems,
            };
          } else {
            this.tableData = [];
            this.resetSummary();
            this.currentPage = 1;
            this.page = 1;
            this.totalItems = 0;
            this.pagination = {
              pageIndex: 1,
              pageSize: this.pageSize,
              total: 0,
            };
          }
        },
        error => {
          this.isLoading = false;
          this.tableData = [];
          this.resetSummary();
          this.currentPage = 1;
          this.page = 1;
          this.totalItems = 0;
          this.pagination = {
            pageIndex: 1,
            pageSize: this.pageSize,
            total: 0,
          };
          this.message.error(
            this.transloco.translate('reports_inventory.load_data_failed'),
          );
          console.error('Error loading report:', error);
        },
      );
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.page = page;
    this.onSubmit();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.page = 1;
    this.currentPage = 1;
    this.onSubmit();
  }

  onSortChange(sort: { key: string; value: string }): void {
    this.sortField = sort.key;
    this.sortOrder = sort.value === 'ascend' ? 'ASC' : 'DESC';
    this.onSubmit();
  }

  buildReportRequest(): DetailedImportExportByTransactionRequestDto {
    const formValues = this.filterForm.value;
    const request: DetailedImportExportByTransactionRequestDto = {
      page: this.page,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder,
    };

    if (formValues.sites && formValues.sites.length) {
      request.site_ids = formValues.sites;
    }

    if (formValues.warehouses && formValues.warehouses.length) {
      request.warehouse_ids = formValues.warehouses;
    }

    if (formValues.partnerType) {
      request.partner_type = formValues.partnerType;
    }

    // const validDocumentTypes = [
    //   'receipt',
    //   'issue',
    //   'transfer_in',
    //   'transfer_out',
    //   'return_sale',
    //   'return_purchase',
    //   'sale',
    //   'purchase',
    // ];

    if (formValues.documentType) {
      request.transaction_types = formValues.documentType;
      //   let validTypes: string[] = [];

      //   if (
      //     Array.isArray(formValues.documentType) &&
      //     formValues.documentType.length > 0
      //   ) {
      //     validTypes = formValues.documentType.filter(type =>
      //       validDocumentTypes.includes(type),
      //     );
      //   } else if (
      //     typeof formValues.documentType === 'string' &&
      //     validDocumentTypes.includes(formValues.documentType)
      //   ) {
      //     validTypes = [formValues.documentType];
      //   }

      //   if (validTypes.length > 0) {
      //     request.transaction_types = validTypes;
      //   }
      // } else if (formValues.transactionType) {
      //   if (validDocumentTypes.includes(formValues.transactionType)) {
      //     request.transaction_types = [formValues.transactionType];
      //   }
    }

    if (formValues.categories && formValues.categories.length) {
      request.category_ids = formValues.categories;
    }

    if (formValues.products) {
      request.product_variant_ids = formValues.products.map(v => v.value);
    }

    if (formValues.dateRange && formValues.dateRange.length === 2) {
      request.start_date = formatDate(formValues.dateRange[0]);
      request.end_date = formatDate(formValues.dateRange[1]);
    } else {
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      request.start_date = formatDate(firstDay);
      request.end_date = formatDate(today);
    }

    return request;
  }

  processReportData(data: DetailedImportExportByTransactionItemDto[]): any[] {
    return data.map(item => {
      // Ưu tiên sử dụng transaction_type_display từ API nếu có
      let transactionTypeDisplay = item.transaction_type_display;

      // Nếu không có transaction_type_display, tạo từ transaction_type
      if (!transactionTypeDisplay) {
        const transactionTypeMap = {
          // Các loại giao dịch nhập kho
          receipt: 'reports_inventory.import', // Phiếu nhập kho
          transfer_in: 'reports_inventory.import', // Nhập chuyển kho
          return_sale: 'reports_inventory.import', // Trả hàng bán
          purchase: 'reports_inventory.import', // Mua hàng

          // Các loại giao dịch xuất kho
          issue: 'reports_inventory.export', // Phiếu xuất kho
          transfer_out: 'reports_inventory.export', // Xuất chuyển kho
          return_purchase: 'reports_inventory.export', // Trả hàng mua
          sale: 'reports_inventory.export', // Bán hàng
        };

        const translationKey = transactionTypeMap[item.transaction_type];
        if (translationKey) {
          transactionTypeDisplay = this.transloco.translate(translationKey);
        } else {
          transactionTypeDisplay = item.transaction_type || '';
        }
      }

      // Ưu tiên sử dụng document_type_display từ API nếu có
      let documentTypeDisplay = item.document_type_display;

      // Nếu không có document_type_display, tạo từ document_type
      if (!documentTypeDisplay) {
        const documentTypeMap = {
          // Các loại chứng từ nhập kho
          receipt: 'reports_inventory.receipt', // Phiếu nhập kho
          transfer_in: 'reports_inventory.transfer_in', // Nhập chuyển kho
          return_sale: 'reports_inventory.return_sale', // Trả hàng bán
          purchase: 'reports_inventory.purchase', // Mua hàng

          // Các loại chứng từ xuất kho
          issue: 'reports_inventory.issue', // Phiếu xuất kho
          transfer_out: 'reports_inventory.transfer_out', // Xuất chuyển kho
          return_purchase: 'reports_inventory.return_purchase', // Trả hàng mua
          sale: 'reports_inventory.sale', // Bán hàng
        };

        const translationKey = documentTypeMap[item.document_type];
        if (translationKey) {
          documentTypeDisplay = this.transloco.translate(translationKey);
        } else {
          documentTypeDisplay = item.document_type || '';
        }
      }

      return {
        ...item,
        product_name: item.product_name || 'Unknown Product',
        product_code: item.product_code || '',
        site_name: item.site_name || '',
        site_id: item.site_id || '',
        warehouse_name: item.warehouse_name || '',
        warehouse_code: item.warehouse_code || '',
        partner_name: item.partner_name || '',
        partner_code: item.partner_code || '',
        transaction_type_display: transactionTypeDisplay,
        document_type_display: documentTypeDisplay,
        category_name: item.category_name || '',
        transaction_date_formatted:
          item.transaction_date_formatted ||
          formatDate(new Date(item.transaction_date)),
        in_quantity: item.in_quantity || 0,
        out_quantity: item.out_quantity || 0,
        in_value: item.in_value || 0,
        out_value: item.out_value || 0,
        unit: item.unit || '',
        note: item.note || '',
        created_by: item.created_by || '',
      };
    });
  }

  resetSummary(): void {
    this.totalImportValue = 0;
    this.totalExportValue = 0;
    this.totalImportQuantity = 0;
    this.totalExportQuantity = 0;
  }

  @ViewChild('valueTemplate', { static: false }) valueTemplate: TemplateRef<
    any
  >;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.columns = this.getColumns();
    });
  }

  calculateSummary(): void {
    this.resetSummary();

    this.tableData.forEach(item => {
      this.totalImportQuantity += item.in_quantity || 0;
      this.totalExportQuantity += item.out_quantity || 0;
      this.totalImportValue += item.in_value || 0;
      this.totalExportValue += item.out_value || 0;
    });
  }

  getColumns(): any[] {
    return [
      {
        title: this.transloco.translate('reports_inventory.site_code'),
        key: 'site_id',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.site'),
        key: 'site_name',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.warehouse_code'),
        key: 'warehouse_code',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.warehouse'),
        key: 'warehouse_name',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.document_number'),
        key: 'document_number',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.document_type'),
        key: 'document_type_display',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.transaction_date'),
        key: 'transaction_date_formatted',
        width: 120,
        sortOrder: 'descend',
        sortFn: (a, b) =>
          new Date(a.transaction_date).getTime() -
          new Date(b.transaction_date).getTime(),
      },
      {
        title: this.transloco.translate('reports_inventory.created_by'),
        key: 'created_by',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.partner'),
        key: 'partner_name',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.product_code'),
        key: 'product_code',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.product_name'),
        key: 'product_name',
        width: 200,
      },
      {
        title: this.transloco.translate('reports_inventory.product_category'),
        key: 'category_name',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.unit'),
        key: 'unit',
        width: 80,
      },
      {
        title: this.transloco.translate('reports_inventory.in_quantity'),
        key: 'in_quantity',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.in_value'),
        key: 'in_value',
        width: 120,
        ...(this.valueTemplate
          ? { tplCell: this.valueTemplate }
          : {
              render: (record: any) => {
                return record.in_value
                  ? `${record.in_value.toLocaleString('vi-VN')} VND`
                  : '';
              },
            }),
      },
      {
        title: this.transloco.translate('reports_inventory.out_quantity'),
        key: 'out_quantity',
        width: 120,
      },
      {
        title: this.transloco.translate('reports_inventory.out_value'),
        key: 'out_value',
        width: 120,
        ...(this.valueTemplate
          ? { tplCell: this.valueTemplate }
          : {
              render: (record: any) => {
                return record.out_value
                  ? `${record.out_value.toLocaleString('vi-VN')} VND`
                  : '';
              },
            }),
      },
    ];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    this.isExporting = true;

    const request = this.buildReportRequest();

    delete request.page;
    delete request.limit;

    console.debug(
      'Export detailed import export by transaction report request:',
      request,
    );

    this.inventoryService
      .downloadDetailedImportExportByTransaction(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (blob: Blob) => {
          this.isExporting = false;
          const fileName = `detailed_import_export_by_transaction_report_${formatDate(
            new Date(),
          )}.xlsx`;
          saveAs(blob, fileName);
          this.message.success(
            this.transloco.translate('reports_inventory.export_success'),
          );
        },
        error => {
          this.isExporting = false;
          this.message.error(
            this.transloco.translate('reports_inventory.export_failed'),
          );
          console.error('Error exporting report:', error);
        },
      );
  }
}
