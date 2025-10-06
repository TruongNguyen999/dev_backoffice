import { Location } from '@angular/common';
import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ICustomerRequest } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { CustomerService } from '@bo/core/services/customer.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { subYears } from 'date-fns';
import { saveAs } from 'file-saver';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { crmColumnsDef } from '../../constants/table';
import { Observable, of, Subject } from 'rxjs';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { stringToNumber } from '@bo/shared/utils/converter';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent extends BaseRoutedComponent
  implements
  OnInit,
  OnDestroy,
  BrOnInit,
  BrAfterParseLocation,
  BrOnSameNavigation {
  isLoading = false;
  isImporting = false;
  allColumns: ITableColumn[] = crmColumnsDef;
  rows: IRowData[] = [];
  rowTotal: IRowData;
  reportId = 'customer';
  filterForm: FormGroup;
  numberOfRows = 0;
  isExporting = false;
  page = 1;
  pageSize = 10;
  visibleCustomerModal = false;
  destroyed$ = new Subject<void>();

  @ViewChild('renderCellName', { static: true }) renderCellName: TemplateRef<
    ICellContext
  >;
  @ViewChild('renderCellBoolean', { static: true })
  renderCellBoolean: TemplateRef<ICellContext>;
  @ViewChild('fileInput', { static: false }) fileInput: ElementRef;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private employeeService: EmployeeService,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private header: HeaderService,
    private modal: NzModalService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
    private message: NzMessageService,
  ) {
    super(router, activatedRoute, location);
    this.filterForm = this.fb.group({
      searchTerm: [''],
      createdRange: [null],
      lastVisitRange: [null],
      sites: [[]],
      lastBookingRange: [null],
      birthdayRange: [null],
      ageRange: [null],
      numberOfSalesRange: [null],
      saleAmountRange: [null],
      loyaltyPointRange: [null],
      tags: [null],
      created_employee: [null],
      is_beconnect_user: [null],
      marketing_allowed: [null],
      active: [null],
      genders: [null],
      sources: [null],
      groups: [null],
      area: [null],
      booked_locations: [null],
      page: ['1'],
      limit: ['10'],
    });
  }

  ngOnInit() {
    // console.log('ngOnInit called');
    this.header.title = 'customer';
    this.allColumns = this.getAllColumns();
    if (!this.rows.length) {
      const body = this.buildCustomerRequest();
      this.getCustomers(body, this.page);
    }
  }

  brOnInit() {
    console.log('brOnInit called');
    this.filterForm = this.fb.group({
      search: [''],
      ui_mode: ['backoffice'],
      page: ['1'],
      limit: ['10'],
    });
    const body = this.buildCustomerRequest();
    this.getCustomers(body, this.page);
    this.onSubmit();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    console.log('brAfterParseLocation called with query:', query);
    if (Object.keys(query || {}).length <= 0) {
      this.getCustomers(this.buildCustomerRequest(), this.page);
      return;
    }
    let { searchTerm, page = '1', limit = '10' } = query;
    page = stringToNumber(page) || 1;
    limit = stringToNumber(limit) || 10;

    const pendingValue = {
      searchTerm: searchTerm || '',
      page: page.toString(),
      limit: limit.toString(),
    };
    this.filterForm.patchValue(pendingValue);
    this.page = page;
    this.pageSize = limit;
    const body = this.buildCustomerRequest(pendingValue);
    this.getCustomers(body, page);
  }

  brOnSameNavigation(): void {
    console.log('brOnSameNavigation called');
    const body = this.buildCustomerRequest();
    this.getCustomers(body, this.page);
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onPressCreateCustomer() {
    this.visibleCustomerModal = true;
  }

  onOkCreateCustomer(response: any) { }

  onSubmit() {
    console.log('onSubmit called');
    const body = this.buildCustomerRequest();
    this.updateLocationAndState({ ...body, page: 1 });
    this.getCustomers(body, 1);
  }

  fetchData($event: { page?: number }) {
    console.log('fetchData called with:', $event);
    const page = $event.page || 1;
    const body = this.buildCustomerRequest();
    this.gotoPage(page);
  }

  gotoPage(page = 1) {
    console.log('gotoPage called with page:', page);
    const body = this.buildCustomerRequest();
    this.updateLocationAndState({ ...body, page });
    this.getCustomers(body, page);
  }

  private updateLocationAndState(body: any) {
    console.log('updateLocationAndState called with body:', body);
    const query = this.mergeQuery(body, ['searchTerm', 'page', 'limit']);
    this.updateCurrentLocation({ queryParams: query });
  }

  getCustomers(request: any, page: number = 1) {
    // console.log('getCustomers called with page:', page, 'request:', request);
    this.isLoading = true;
    const params = { ...request, page, limit: this.pageSize };
    this.customerService
      .getAllV2(params)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(
        res => {
          // console.log('getCustomers response:', res);
          if (res && res.data) {
            const { Customers = [], meta = {} } = res.data;
            this.rows = Customers;
            this.pageSize = meta.limit || this.pageSize;
            this.numberOfRows = meta.total || 0;
            this.page = meta.page || page;
            // console.log('Response meta:', meta);
            // console.log('Response rows:', Customers);
          } else {
            this.rows = [];
            this.numberOfRows = 0;
            this.page = page;
            this.modal.warning({
              nzTitle: this.transloco.translate('warnings.no_data'),
              nzContent: this.transloco.translate(
                'warnings.no_customers_found',
              ),
            });
          }
        },
        error => {
          console.error('getCustomers error:', error);
          this.rows = [];
          this.numberOfRows = 0;
          this.page = page;
          this.message.error(error.msg || error.message || 'Lỗi không xác định');
        },
      );
  }

  getCustomersExcel(request: any, page: number = 1) {
    this.isExporting = true;
    const params = { ...request, page, limit: 100_000 };
    this.customerService
      .getAllExcel(params)
      .pipe(
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(
        res => {
          if (res && res.data) {
            const { Customers = [], meta = {} } = res.data;
            const headers = crmColumnsDef.map(col =>
              this.transloco.translate(`crm.import.${col.title}`),
            );
            const customerData = Customers.map(row => ({
              [this.transloco.translate('crm.import.customer_code')]:
                row.customer_code || '',
              [this.transloco.translate('crm.import.name')]:
                row.full_name ||
                `${row.first_name || ''} ${row.mid_name ||
                  ''} ${row.last_name || ''}`.trim(),
              [this.transloco.translate('crm.import.email')]: row.email || '',
              [this.transloco.translate('crm.import.created_by_employee')]:
                row.created_by_employee || '',
              [this.transloco.translate('crm.import.address')]:
                row.address || '',
              [this.transloco.translate('crm.import.group')]:
                row.group_name || '',
              [this.transloco.translate('crm.import.source')]:
                row.source_name || '',
              [this.transloco.translate('crm.import.phone_number')]:
                row.phone_number || '',
              [this.transloco.translate('crm.import.site')]:
                row.created_at_site_name || '',
              [this.transloco.translate('crm.import.notes')]: row.notes || '',
              [this.transloco.translate('crm.import.tags')]: row.tag_names
                ? row.tag_names.join(', ')
                : '',
              [this.transloco.translate('crm.import.loyalty_points')]:
                row.loyalty_points || 0,
              [this.transloco.translate('crm.import.no_of_sales')]:
                row.no_of_sales || 0,
              [this.transloco.translate('crm.import.sale_amount')]:
                row.sale_amount || 0,
              [this.transloco.translate('crm.import.active')]: row.active
                ? this.transloco.translate('crm.import.active_status')
                : this.transloco.translate('crm.import.inactive_status'),
              [this.transloco.translate(
                'crm.import.is_beconnect_user',
              )]: row.is_beconnect_user
                  ? this.transloco.translate('crm.import.yes')
                  : this.transloco.translate('crm.import.no'),
              [this.transloco.translate(
                'crm.import.marketing_allowed',
              )]: row.marketing_allowed
                  ? this.transloco.translate('crm.import.yes')
                  : this.transloco.translate('crm.import.no'),
            }));
            const summaryData = {
              [this.transloco.translate('crm.import.customer_code')]: '',
              [this.transloco.translate('crm.import.name')]: '',
              [this.transloco.translate('crm.import.email')]: '',
              [this.transloco.translate('crm.import.created_by_employee')]: '',
              [this.transloco.translate('crm.import.address')]: '',
              [this.transloco.translate('crm.import.group')]: '',
              [this.transloco.translate('crm.import.source')]: '',
              [this.transloco.translate('crm.import.phone_number')]: '',
              [this.transloco.translate('crm.import.site')]: '',
              [this.transloco.translate('crm.import.notes')]: '',
              [this.transloco.translate('crm.import.tags')]: '',
              [this.transloco.translate(
                'crm.import.loyalty_points',
              )]: Customers.length
                  ? Customers.reduce(
                    (sum, row) => sum + (row.loyalty_points || 0),
                    0,
                  )
                  : 0,
              [this.transloco.translate(
                'crm.import.no_of_sales',
              )]: Customers.length
                  ? Customers.reduce(
                    (sum, row) => sum + (row.no_of_sales || 0),
                    0,
                  )
                  : 0,
              [this.transloco.translate(
                'crm.import.sale_amount',
              )]: Customers.length
                  ? Customers.reduce(
                    (sum, row) => sum + (row.sale_amount || 0),
                    0,
                  )
                  : 0,
              [this.transloco.translate('crm.import.active')]: '',
              [this.transloco.translate('crm.import.is_beconnect_user')]: '',
              [this.transloco.translate('crm.import.marketing_allowed')]: '',
            };
            const exportData = [...customerData, summaryData];
            const worksheet = XLSX.utils.json_to_sheet(exportData, {
              header: headers,
            });
            worksheet['!cols'] = [
              { wch: 15 },
              { wch: 25 },
              { wch: 25 },
              { wch: 20 },
              { wch: 30 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 30 },
              { wch: 20 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
            ];
            const workbook = {
              Sheets: { 'Danh sách khách hàng': worksheet },
              SheetNames: ['Danh sách khách hàng'],
            };
            const excelBuffer = XLSX.write(workbook, {
              bookType: 'xlsx',
              type: 'array',
              compression: true,
            });
            this.saveAsFile(excelBuffer, 'danh-sach-khach-hang', 'xlsx');
          } else {
            this.rows = [];
            this.modal.warning({
              nzTitle: this.transloco.translate('warnings.no_data'),
              nzContent: this.transloco.translate(
                'warnings.no_customers_found',
              ),
            });
          }
        },
        error => {
          console.error('getCustomersExcel error:', error);
          this.rows = [];
          this.message.error(error.msg || error.message || 'Lỗi không xác định');
        },
      );
  }

  buildCustomerRequest(value = this.filterForm.value): ICustomerRequest {
    const {
      searchTerm,
      createdRange,
      lastVisitRange,
      sites,
      lastBookingRange,
      birthdayRange,
      ageRange,
      numberOfSalesRange,
      saleAmountRange,
      loyaltyPointRange,
      tags,
      created_employee,
      is_beconnect_user,
      marketing_allowed,
      active,
      genders,
      sources,
      groups,
      area,
      booked_locations,
      page,
      limit,
    } = value;

    const [createdFrom, createdTo] = rangeOrDefault(createdRange);
    const [lastVisitFrom, lastVisitTo] = lastVisitRange || [null, null];
    const [lastBookingFrom, lastBookingTo] = lastBookingRange || [null, null];
    const [
      birthDayStartDay,
      birthDayStartMonth,
      birthDayEndDay,
      birthDayEndMonth,
    ] = birthdayRange || [null, null, null, null];
    const [ageFrom, ageTo] = ageRange || [null, null];
    const [numberOfSalesFrom, numberOfSalesTo] = numberOfSalesRange || [
      null,
      null,
    ];
    const [loyaltyPointFrom, loyaltyPointTo] = loyaltyPointRange || [
      null,
      null,
    ];
    const [saleAmountFrom, saleAmountTo] = saleAmountRange || [null, null];

    const todayDate = new Date();

    return {
      search_text: searchTerm || null,
      created_from: getTime(createdFrom),
      created_to: getTime(createdTo),
      last_visit_from: getTime(lastVisitFrom),
      last_visit_to: getTime(lastVisitTo),
      sites,
      last_booking_from: getTime(lastBookingFrom),
      last_booking_to: getTime(lastBookingTo),
      birthday_from:
        birthDayStartDay && birthDayStartMonth
          ? birthDayStartMonth * 100 + birthDayStartDay
          : null,
      birthday_to:
        birthDayEndDay && birthDayEndMonth
          ? birthDayEndMonth * 100 + birthDayEndDay
          : null,
      dob_from: getTime(subYears(todayDate, ageTo)),
      dob_to: getTime(subYears(todayDate, ageFrom)),
      number_of_sales_from: numberOfSalesFrom,
      number_of_sales_to: numberOfSalesTo,
      sale_amount_from: saleAmountFrom,
      sale_amount_to: saleAmountTo,
      loyalty_points_from: loyaltyPointFrom,
      loyalty_points_to: loyaltyPointTo,
      tags: tags && tags.length > 0 ? tags : null,
      employees:
        created_employee && created_employee.length > 0
          ? created_employee
          : null,
      is_beconnect_user,
      active,
      marketing_allowed,
      genders,
      sources,
      groups,
      area,
      booked_locations,
      page: page || '1',
      limit: limit || '10',
    } as any;
  }

  exportToExcel(): void {
    this.isExporting = true;
    const headers = crmColumnsDef.map(col =>
      this.transloco.translate(`crm.import.${col.title}`),
    );
    const customerData = this.rows.map(row => ({
      [this.transloco.translate('crm.import.customer_code')]:
        row.customer_code || '',
      [this.transloco.translate('crm.import.name')]:
        row.full_name ||
        `${row.first_name || ''} ${row.mid_name || ''} ${row.last_name ||
          ''}`.trim(),
      [this.transloco.translate('crm.import.email')]: row.email || '',
      [this.transloco.translate('crm.import.created_by_employee')]:
        row.created_by_employee || '',
      [this.transloco.translate('crm.import.address')]: row.address || '',
      [this.transloco.translate('crm.import.group')]: row.group_name || '',
      [this.transloco.translate('crm.import.source')]: row.source_name || '',
      [this.transloco.translate('crm.import.phone_number')]:
        row.phone_number || '',
      [this.transloco.translate('crm.import.site')]:
        row.created_at_site_name || '',
      [this.transloco.translate('crm.import.notes')]: row.notes || '',
      [this.transloco.translate('crm.import.tags')]: row.tag_names
        ? row.tag_names.join(', ')
        : '',
      [this.transloco.translate('crm.import.loyalty_points')]:
        row.loyalty_points || 0,
      [this.transloco.translate('crm.import.no_of_sales')]:
        row.no_of_sales || 0,
      [this.transloco.translate('crm.import.sale_amount')]:
        row.sale_amount || 0,
      [this.transloco.translate('crm.import.active')]: row.active
        ? this.transloco.translate('crm.import.active_status')
        : this.transloco.translate('crm.import.inactive_status'),
      [this.transloco.translate(
        'crm.import.is_beconnect_user',
      )]: row.is_beconnect_user
          ? this.transloco.translate('crm.import.yes')
          : this.transloco.translate('crm.import.no'),
      [this.transloco.translate(
        'crm.import.marketing_allowed',
      )]: row.marketing_allowed
          ? this.transloco.translate('crm.import.yes')
          : this.transloco.translate('crm.import.no'),
    }));
    const summaryData = {
      [this.transloco.translate('crm.import.customer_code')]: '',
      [this.transloco.translate('crm.import.name')]: '',
      [this.transloco.translate('crm.import.email')]: '',
      [this.transloco.translate('crm.import.created_by_employee')]: '',
      [this.transloco.translate('crm.import.address')]: '',
      [this.transloco.translate('crm.import.group')]: '',
      [this.transloco.translate('crm.import.source')]: '',
      [this.transloco.translate('crm.import.phone_number')]: '',
      [this.transloco.translate('crm.import.birthday')]: '',
      [this.transloco.translate('crm.import.created_at')]: '',
      [this.transloco.translate('crm.import.site')]: '',
      [this.transloco.translate('crm.import.last_visit_at')]: '',
      [this.transloco.translate('crm.import.notes')]: '',
      [this.transloco.translate('crm.import.tags')]: '',
      [this.transloco.translate('crm.import.loyalty_points')]: this.numberOfRows
        ? this.rows.reduce((sum, row) => sum + (row.loyalty_points || 0), 0)
        : 0,
      [this.transloco.translate('crm.import.no_of_sales')]: this.numberOfRows
        ? this.rows.reduce((sum, row) => sum + (row.no_of_sales || 0), 0)
        : 0,
      [this.transloco.translate('crm.import.sale_amount')]: this.numberOfRows
        ? this.rows.reduce((sum, row) => sum + (row.sale_amount || 0), 0)
        : 0,
      [this.transloco.translate('crm.import.active')]: '',
      [this.transloco.translate('crm.import.is_beconnect_user')]: '',
      [this.transloco.translate('crm.import.marketing_allowed')]: '',
    };
    const exportData = [...customerData, summaryData];
    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    worksheet['!cols'] = [
      { wch: 15 },
      { wch: 25 },
      { wch: 25 },
      { wch: 20 },
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
      { wch: 30 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
    ];
    const workbook = {
      Sheets: { 'Danh sách khách hàng': worksheet },
      SheetNames: ['Danh sách khách hàng'],
    };
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
      compression: true,
    });
    this.saveAsFile(excelBuffer, 'danh-sach-khach-hang', 'xlsx');
  }

  private saveAsFile(
    buffer: any,
    fileName: string,
    fileExtension: string,
  ): void {
    const data: Blob = new Blob([buffer], {
      type:
        fileExtension === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/octet-stream',
    });
    FileSaver.saveAs(
      data,
      `${fileName}_${new Date().getTime()}.${fileExtension}`,
    );
  }

  onExportClick() {
    this.isExporting = true;
    const request = this.buildCustomerRequest();
    const meta = {
      title: this.translate('report_file.title'),
      sheet_name: this.translate('report_file.sheet_name'),
      file_name: this.translate('report_file.file_name'),
    };
    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.customerService.downloadCustomerReports({
            ...request,
            page: 1,
            size: 100_000,
            meta: {
              file_name: meta.file_name,
              sheets: [{ tabName: meta.sheet_name, title: meta.title, cols }],
            },
          });
        }),
        finalize(() => (this.isExporting = false)),
      )
      .subscribe(fileBlob => saveAs(fileBlob, `${meta.file_name}.xlsx`));
  }

  private getAllColumns(): ITableColumn[] {
    return this.allColumns.map(col => {
      if (col.key === 'name') {
        return { ...col, templateRef: this.renderCellName };
      } else if (
        col.key === 'active' ||
        col.key === 'is_beconnect_user' ||
        col.key === 'marketing_allowed'
      ) {
        return { ...col, templateRef: this.renderCellBoolean };
      }
      return { ...col };
    });
  }

  private getColumns(): Observable<{ columns: ITableColumn[] }> {
    const employeeFields = [
      'id',
      'first_name',
      'last_name',
      'mid_name',
      'pos_pin',
      'photo_url',
      'can_edit_cash_movement_cbo',
      'can_reconcile_takings',
      'can_login',
      'pin_required',
      'can_discount',
      'can_refund',
      'can_adjust_loyalty_points',
      'can_delete_client',
      'can_void_sale',
      'can_delete_booking_cbo',
      'can_view_sale_per_staff',
      'can_manually_open_cashdrawer',
      'can_manage_clients',
      'can_view_current_takings',
      'can_perform_cash_movement',
      'can_delete_open_sale_cbo',
      'is_admin',
      'active',
      'company_id',
      'is_deleted',
      'deleted_at',
      'created_at',
      'position',
      'date_of_birth',
      'email',
      'phone_number',
      'home_phone_number',
      'company_phone_number',
      'street',
      'address',
      'region',
      'state_province',
      'postal_code',
    ];
    const cols: ITableColumn[] = employeeFields.map(field => ({
      key: field,
      title: `crm.import.${field}`,
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true,
    }));
    return of({ columns: cols });
  }

  translate(key: string) {
    return this.transloco.translate(`crm.import.${key}`);
  }

  // Trigger file input for Excel import
  importExcel() {
    this.fileInput.nativeElement.click();
  }
  downloadSampleExcel(): void {
    const link = document.createElement('a');
    link.href = 'assets/sample-files/Category_Import_Template - Retail.xlsx';
    link.download = 'Sample_Import_Customer.xlsx';
    link.click();
  }
  // Handle file selection and Excel parsing
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    this.isImporting = true;
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheet];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      this.processExcelData(jsonData);
    };
    reader.onerror = () => {
      this.modal.error({
        nzTitle: this.transloco.translate('error_reading_file'),
        nzContent: this.transloco.translate('error_reading_file'),
      });
      this.isImporting = false;
    };
    reader.readAsArrayBuffer(file);

    this.fileInput.nativeElement.value = '';
  }

  // Process Excel data and import customers
  processExcelData(excelData: any[]) {
    if (!excelData || excelData.length === 0) {
      this.modal.warning({
        nzTitle: this.transloco.translate('empty_excel_file'),
        nzContent: this.transloco.translate('empty_excel_file'),
      });
      this.isImporting = false;
      return;
    }

    const invalidRows: string[] = [];
    const requests = excelData.map((row, index) => {
      const data = {
        customer_code: row['Mã khách hàng'] || '',
        first_name: row['Tên đầu'] || '',
        last_name: row['Tên cuối'] || '',
        mid_name: row['Tên giữa'] || '',
        email: row['Email'] || '',
        phone_number: row['Số điện thoại'] || '',
        street_address: row['Địa chỉ'] || '',
        city: row['Thành phố'] || '',
        state: row['Tiểu bang'] || '',
        postcode: row['Mã bưu điện'] || '',
        country_code: row['Mã quốc gia'] || 'VN',
        notes: row['Ghi chú'] || '',
        active:
          row['Hoạt động'] === 1 ||
            row['Hoạt động'] === true ||
            row['Hoạt động'] === 'Có'
            ? 1
            : 0,
        loyalty_points: Number(row['Điểm tích lũy']) || 0,
        tags: row['Thẻ']
          ? String(row['Thẻ'])
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag)
          : [],
        source_id: row['Nguồn'] || null,
        group_id: row['Nhóm'] || null,
        birday: row['Ngày sinh']
          ? (() => {
            try {
              const date = new Date(row['Ngày sinh']);
              return isNaN(date.getTime()) ? null : date.getTime();
            } catch (e) {
              console.warn(
                `Invalid date format for dob in row ${index + 1}:`,
                row['Ngày sinh'],
              );
              return null;
            }
          })()
          : null,
        gender: row['Giới tính'] || null,
      };

      // Validate required fields
      if (!data.customer_code || !data.first_name || !data.last_name) {
        invalidRows.push(
          `Dòng ${index + 1}: Dữ liệu không hợp lệ: ${JSON.stringify(row)}`,
        );
        return Promise.resolve(null); // Skip invalid row
      }

      return this.customerService
        .create(data)
        .toPromise()
        .catch(err => {
          console.error(`Lỗi API cho dòng ${index + 1}:`, data, err);
          const errorMsg =
            err.error && err.error.msg ? err.error.msg : 'Lỗi không xác định';
          invalidRows.push(
            `Dòng ${index + 1}: ${errorMsg} (${JSON.stringify(data)})`,
          );
          return null; // Continue with other rows
        });
    });

    Promise.all(requests)
      .then(responses => {
        const successCount = responses.filter(
          res => res && res.data && res.data.newCustomer,
        ).length;
        const failedCount = responses.length - successCount;

        if (successCount > 0) {
          this.modal.success({
            nzTitle: this.transloco.translate('import_success'),
            nzContent: this.transloco.translate('import_success', {
              count: successCount,
            }),
          });
        }
        if (failedCount > 0) {
          const content =
            invalidRows.length > 0
              ? this.transloco.translate('import_failed_some', {
                count: failedCount,
              }) +
              '\n' +
              invalidRows.join('\n')
              : this.transloco.translate('import_failed_some', {
                count: failedCount,
              });
          this.modal.warning({
            nzTitle: this.transloco.translate('import_failed_some'),
            nzContent: content,
          });
        }
        if (successCount === 0 && failedCount > 0) {
          this.modal.error({
            nzTitle: this.transloco.translate('import_failed'),
            nzContent:
              invalidRows.join('\n') ||
              this.transloco.translate('import_failed'),
          });
        }

        // Refresh the customer list
        const body = this.buildCustomerRequest();
        this.getCustomers(body, this.page);
      })
      .catch(error => {
        this.modal.error({
          nzTitle: this.transloco.translate('import_failed'),
          nzContent:
            invalidRows.join('\n') || this.transloco.translate('import_failed'),
        });
        console.error('Unexpected import error:', error);
      })
      .finally(() => {
        this.isImporting = false;
      });
  }
}

function rangeOrDefault<T>(value: [T, T], type?: any): [T, T] | [null, null] {
  return value || [null, null];
}

function getTime(date: unknown): number | null {
  return date instanceof Date ? date.getTime() : null;
}
