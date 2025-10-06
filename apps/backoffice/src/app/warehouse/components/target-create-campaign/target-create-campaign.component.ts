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
  styleUrls: ['./target-create-campaign.component.scss']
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
  pageSize = 10;
  page = 1;

  request: ICustomerRequest;

  private destroyed$ = new Subject<void>();

  constructor(
    private customerService: CustomerService,
  ) { }

  ngOnInit() {
    this.criteria.valueChanges
      .pipe(
        takeUntil(this.destroyed$)
      )
      .subscribe(value => {
        if (value) {
          this.onRequest(value);
        }
      });
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onRequest(request: ICustomerRequest, page = 1) {
    this.isLoading = true;
    this.request = request;
    this.customerService.getAll({
      ...request,
      page,
      size: this.pageSize
    }).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe(res => {
      if(res && res['data']){
        const { CustomerGroups: rows, meta } = res['data'];
        this.allRows = rows;
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +meta.agg.no_of_rows || rows.length;
        this.page = 1;

        this.formGroup.patchValue({
          criteria: request,
          numOfCustomers: this.numberOfRows
        }, { emitEvent: false });
      }
    });
  }

  goToPage(page = 1) {
    this.onRequest(this.request, page);
  }
}
