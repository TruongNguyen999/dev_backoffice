import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IRatingReportParams } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { ReviewService } from '@bo/core/services/data/review.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sources: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-report-rating',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
export class ReportComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IRatingReportParams>
  implements OnInit, OnDestroy {

  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'reviews';

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get sources() {
    return this.filterForm.get('sources') as FormControl;
  }

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.no_of_rows : 0;
  }

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    private reviewService: ReviewService,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'rating.title';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      sources: this.state.sources,
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  search(request): Observable<any> {
    return this.reviewService.searchBySites(request);
  }

  searchParams() {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      sources: this.state.sources,
    };
  }

  buildState() {
    const { dateRange, sites, page, sources } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      sites,
      ...dateRangeSelected,
      page,
      sources,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort(params) {
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('review.file_name'),
      sheets: [
        {
          title: this.transloco.translate('review.title'),
          sheetName: this.transloco.translate('review.file_name'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request) {
    return this.reviewService.exportReviewBySites(request);
  }
}
