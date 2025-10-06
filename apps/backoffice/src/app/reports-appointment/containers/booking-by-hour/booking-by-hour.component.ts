import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { BookingService } from '@bo/core/services/data/booking.service';
import { allInventoryReportColumns, IRowData, ITableColumn } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { startOfDay } from 'date-fns';
import { finalize } from 'rxjs/operators';

interface ParentItemData {
  key: number;
  name: string;
  platform: string;
  version: string;
  upgradeNum: number | string;
  creator: string;
  createdAt: string;
  expand: boolean;
}

interface ChildrenItemData {
  key: number;
  name: string;
  date: string;
  upgradeNum: string;
}

@Component({
  selector: 'be-booking-by-hour',
  templateUrl: './booking-by-hour.component.html',
  styleUrls: ['./booking-by-hour.component.scss']
})
export class BookingByHourComponent implements OnInit, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  allColumns: ITableColumn[] = allInventoryReportColumns;
  isLoading = false;
  readonly reportId = 'inventory_report';
  filterForm: FormGroup;

  get name(): FormControl {
    return this.filterForm.get('name') as FormControl;
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get employees(): FormControl {
    return this.filterForm.get('employees') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private bookingService: BookingService,
  ) {}

  ngOnInit() {
    this.filterForm = this.fb.group({
      name: '',
      sites: [[]],
      employees: null,
      dateRange: null
    });
  }

  ngOnDestroy(): void {

  }

  onSubmit() {
    this.isLoading = true;
    this.getReport(this.buildRequest());
  }

  getReport(request, page = 1) {
    this.bookingService.getReport<IRowData[]>({ ...request, page, size: 10 }).pipe(
      finalize(() => (this.isLoading = false))
    ).subscribe(({ rows }) => {
      if (rows) {
        this.rows = rows;
      }
    });
  }

  fetchData($event: { page?: number }) {
    this.isLoading = true;
    this.getReport(this.buildRequest(), $event.page);
  }

  buildRequest(value = this.filterForm.value): any {
    const { name, sites, categories, products, groups, tags, status, dateRange } = value;
    const [startTime, endTime] = dateRange || [null, null];
    const normalizeArray = (data) => (data || []).length ? data : null;
    return {
      categories: normalizeArray(categories),
      products: normalizeArray(products),
      tags: normalizeArray(tags),
      sites: [[]],
      status: normalizeArray(status),
      customer_groups: normalizeArray(groups),
      search_text: name,
      from: startTime ? +startOfDay(startTime) : null,
      to: endTime ? +startOfDay(endTime) : null,
      page: 1,
      size: 10
    }
  }
}
