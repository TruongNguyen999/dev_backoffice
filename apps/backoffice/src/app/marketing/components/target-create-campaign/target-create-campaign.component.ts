import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ICustomerRequest } from '@bepos/models-v1';
import { CustomerService } from '@bo/core/services/customer.service';
import { crmColumnsDef } from '@bo/customers/constants/table';
import { IRowData, ITableColumn } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-target-create-campaign',
  templateUrl: './target-create-campaign.component.html',
  styleUrls: ['./target-create-campaign.component.scss'],
})
export class TargetCreateCampaignComponent implements OnInit, OnDestroy {
  @Input() formGroup: FormGroup;

  get criteria() {
    return this.formGroup.get('criteria') as FormControl;
  }

  readonly reportId = 'customer';

  allColumns: ITableColumn[] = crmColumnsDef;
  isLoading = false;
  allRows: IRowData = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 5;
  page = 1;
  selectedRows: any[] = [];

  allChecked = false;
  mapOfCheckedId: { [key: string]: boolean } = {};

  request: ICustomerRequest;

  private destroyed$ = new Subject<void>();

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.criteria.valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(value => {
        if (value) {
          this.getCustomers(value);
        }
      });
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getCustomers(request, page = 1) {
    this.request = request;
    this.isLoading = true;

    this.customerService
      .getAll<{ Customers: any[]; meta: any }>({
        ...request,
        page: page,
        size: this.pageSize,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(res => {
        if (res && res['data']) {
          const data = res.data || {};
          const rows = data['Customers'] || [];
          const meta = data['meta'] || {};

          this.rows = rows;
          this.numberOfRows = +meta.total || rows.length;
          this.page = +meta.page || page;
          this.pageSize = +meta.limit || this.pageSize;

          this.mapOfCheckedId = {};
          this.rows.forEach(row => {
            this.mapOfCheckedId[row.id] = false;
          });
          this.allChecked = false;
        }
      });
  }

  onCheckAll(value: boolean): void {
    this.rows.forEach(item => {
      this.mapOfCheckedId[item.id] = value;
    });
    this.refreshSelectedRows();
  }

  onItemChecked(id: string, checked: boolean): void {
    this.mapOfCheckedId[id] = checked;
    this.refreshSelectedRows();
  }

  refreshSelectedRows(): void {
    const selectedRows = this.rows.filter(row => this.mapOfCheckedId[row.id]);
    this.selectedRows = selectedRows;

    const customerIds = selectedRows.map(row => row.id);
    this.formGroup.patchValue({
      targeted_customers: selectedRows,
      numOfCustomers: selectedRows.length,
      apply_for_customer: true,
      customer_join: customerIds,
    });

    this.allChecked = selectedRows.length === this.rows.length;
  }

  goToPage(page = 1) {
    this.getCustomers(this.request, page);
  }
}
