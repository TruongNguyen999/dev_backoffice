import { OnInit } from '@angular/core';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import {
  ISearchCriteria,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { saveAs } from 'file-saver';

export interface IStateConfig {
  merge?: boolean;
  save?: boolean;
  search?: boolean;
  exportExcel?: boolean;
}

export interface IExportCol {
  type: string;
  name: string;
  header: string;
  dictionary?: { name: string; value: string }[];
}

export interface IExportMetadata {
  fileName: string;
  sheets: {
    cols: IExportCol[];
    sheetName: string;
    title: string;
    children?: { [key: string]: string };
  }[];
}

export interface IExportParams {
  size: number;
  page: number;
  meta: {
    file_name: string;
    sheets: {
      tabName: string;
      title: string;
      cols: IExportCol[];
    }[];
  };
}

export abstract class BaseReportComponent<
  T extends ISearchCriteria,
  R extends IReportResponse,
  S
> implements OnInit {
  protected constructor(
    protected paramsStorageService: UrlParamsService<T>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    protected transloco: TranslocoService,
  ) {}

  state: T;
  reportResult: R;
  isLoading = false;
  isExporting = false;

  abstract defaultState: T;

  abstract readonly reportId: string;

  abstract search(request: S): Observable<R>;

  abstract exportExcel(request: S & IExportParams): Observable<Blob>;

  abstract exportMetadata(): IExportMetadata;

  abstract searchParams(): S;

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.total : 0;
  }

  get rowTotal() {
    return this.reportResult ? this.reportResult.meta.totalPages : null;
  }

  transformSearchResponse(response: R) {
    return response;
  }

  transformExportCols(cols: IExportCol[]) {
    return cols;
  }

  ngOnInit(): void {
    const params = this.paramsStorageService.get(this.defaultState);

    if (params.autoSearch) {
      this.setState(params, { merge: true, save: false });
    } else {
      this.state = { ...params };
    }
  }

  private getRemoteColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId =>
        this.employeeService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId,
        ),
      ),
    );
  }

  private mergeColumns(remoteColumns, allColumns: IExportCol[]) {
    if ((remoteColumns || []).length <= 0) return allColumns;

    return remoteColumns.reduce((acc, current) => {
      const found = allColumns.find(c => c.name === current.key);
      return [...acc, found];
    }, []);
  }

  setState(state: T, config?: IStateConfig): void {
    const { merge, save, search, exportExcel } = {
      merge: true,
      save: true,
      search: true,
      exportExcel: false,
      ...config,
    };
    this.state = merge ? { ...this.state, ...state } : { ...state };

    if (save) this.paramsStorageService.set(this.state, this.defaultState);

    if (search) {
      if (!this.search && !this.searchParams) return;

      this.beforeSearch();
      this.search(this.searchParams())
        .pipe(finalize(() => this.searchCompleted()))
        .subscribe(response => {
          this.reportResult = this.transformSearchResponse(response);
        });
    }

    if (exportExcel) {
      if (!this.exportExcel && !this.exportMetadata) return;

      this.beforeExport();
      const meta = this.exportMetadata();

      this.getRemoteColumns()
        .pipe(
          switchMap(({ columns }) => {
            const exportRequest: S & IExportParams = {
              ...this.searchParams(),
              size: 100_000,
              page: 1,
              meta: {
                file_name: meta.fileName,
                sheets: meta.sheets.map(s => {
                  const mergedCols = this.mergeColumns(columns, s.cols);
                  return {
                    tabName: s.sheetName,
                    title: s.title,
                    cols: this.transformExportCols(
                      mergedCols.map(c => ({
                        ...c,
                        header: this.transloco.translate(c.header),
                      })),
                    ),
                    children: s.children,
                  };
                }),
              },
            };

            return this.exportExcel(exportRequest);
          }),
          finalize(() => this.exportCompleted()),
        )
        .subscribe(blob => saveAs(blob, `${meta.fileName}.xlsx`));
    }
  }

  beforeSearch(): void {
    this.isLoading = true;
  }

  beforeExport(): void {
    this.isExporting = true;
  }

  searchCompleted(): void {
    this.isLoading = false;
  }

  exportCompleted(): void {
    this.isExporting = false;
  }
}
