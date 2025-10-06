import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { Language } from '@bo/core/constants/languages';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { compareFnAsc, ICustomRender, INestedNodeData, IRowData, ITableColumn } from '@bo/shared/models/table';
import { normalizeDataToUpdate, transformColumns } from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Subject } from 'rxjs';
import { first, map, mergeMap, startWith, switchMap, takeUntil, tap } from 'rxjs/operators';

/**
 * Use this table for nested table - table with inner table, which is flat table
 * Example:
 * *Template*
 * <be-core-nested-table
 *   [parentColumns]="parentColumns"
 *   [childrenColumns]="childColumns"
 *   [rows]="rowsNested"
 *   [reportId]="'some-report-nested-id'">
 * </be-core-nested-table>
 *
 * *Component*
 parentColumns: ITableColumn[] = [
 {
      title: 'location',
      key: 'name',
      dataType: TABLE_DATA_TYPES.TEXT,
      locked: true,
      defaultShow: true,
    },
 {
      title: 'platform',
      key: 'platform',
      dataType: TABLE_DATA_TYPES.TEXT,
      locked: true,
      defaultShow: true,
    },
 {
      title: 'version',
      key: 'version',
      dataType: TABLE_DATA_TYPES.TEXT,
    },
 ];
 childColumns: ITableColumn[] = [
 {
      title: 'date',
      key: 'date',
      dataType: TABLE_DATA_TYPES.TEXT,
      locked: true,
      defaultShow: true,
    },
 {
      title: 'name',
      key: 'name',
      dataType: TABLE_DATA_TYPES.TEXT,
      locked: true,
      defaultShow: true,
    },
 {
      title: 'status',
      key: 'status',
      dataType: TABLE_DATA_TYPES.TEXT,
      locked: true,
      defaultShow: true,
    },
 ];
 rowsNested: INestedNodeData[] = [
 {
      rowData: {
        name: 'Tiep',
        platform: 'IOS',
        version: 1
      },
      children: [
        {
          date: '12/12/2019',
          name: 'Tiep Phan',
          status: 'finished'
        },
        {
          date: '10/1/2019',
          name: 'Tiep Phan Tuan',
          status: 'finished'
        }
      ]
    },
 {
      rowData: {
        name: 'Pa',
        platform: 'Android',
        version: 1
      },
      children: [
        {
          date: '12/12/2019',
          name: 'Pa Phan',
          status: 'finished'
        },
        {
          date: '10/1/2019',
          name: 'Tiep Phan',
          status: 'finished'
        }
      ]
    }
 ];
 */

@Component({
  selector: 'be-core-nested-table',
  templateUrl: './core-nested-table.component.html',
  styleUrls: ['./core-nested-table.component.scss'],
  // tslint:disable-next-line:no-host-metadata-property
  host: {
    class: 'be-core-nested-table'
  },
})
export class CoreNestedTableComponent implements OnInit, OnDestroy, OnChanges {
  @Input() title = '';
  @Input() reportId: string;
  @Input() showCheckbox = false;
  @Input() parentColumns: ITableColumn[] = [];
  @Input() childrenColumns: ITableColumn[] = [];
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() rows: INestedNodeData[] = [];
  @Input() rowTotal: IRowData = {};
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() withConfigColumns = true;
  @Input() labels = {
    left: '',
    right: ''
  };
  @Input() useFrontPagination: boolean;
  @Input() isShowSizeChanger = false; // default for now

  @Input() isBordered = false;
  @Input() size: 'small' | 'middle' | 'default' = 'middle';
  @Input() isOptimisticUpdate = true;

  @Input() customRenders: ICustomRender[] = [];

  @Input() wrapInCard = true;

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() selectAll = new EventEmitter<boolean>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() columnsOrderChanged = new EventEmitter<{
    oldCols: ITableColumn[];
    newCols: ITableColumn[];
  }>();

  destroyed$ = new Subject<void>();

  allParentColumns: ITableColumn[] = [];
  allChildrenColumns: ITableColumn[] = [];

  constructor(
    private appCtx: AppContext,
    private empService: EmployeeService,
    private transloco: TranslocoService
  ) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.reportId) {
      throw new Error('Missing required field reportId');
    }
  }

  ngOnInit() {
    const lang$ = this.transloco.langChanges$.pipe(
      startWith<Language>(this.transloco.getActiveLang() as Language),
      switchMap(lang => this.transloco.selectTranslation(lang))
    );
    const columns$ = this.appCtx.employeeId$.pipe(
      first(),
      switchMap(empId =>
        this.empService.getColumnSettingsForReport(empId, this.reportId)
      ),
      map(x => (x && x.columns ? x.columns : []))
    );
    combineLatest([lang$, columns$])
      .pipe(
        tap(() => {
          // transform column with title translated
          this.allParentColumns = this.parentColumns.map(col =>
            transformColumns(col, this.transloco)
          );
          this.allChildrenColumns = this.childrenColumns.map(col =>
            transformColumns(col, this.transloco)
          );
        }),
        map(([lang, columnsRemote]) => {
          // transform remote column with title translated
          return columnsRemote.map(col =>
            transformColumns(col, this.transloco, true)
          );
        }),
        takeUntil(this.destroyed$)
      )
      .subscribe(columnsRemote => {
        // col to render for parent
        let columnsToRender: ITableColumn[] = [];
        const remainingColumns: ITableColumn[] = [];
        if (columnsRemote.length <= 0) {
          this.allParentColumns.forEach(col => {
            if (col.locked || col.defaultShow) {
              columnsToRender.push(col);
            } else {
              remainingColumns.push(col);
            }
          });
        } else {
          // store col order to reorder later
          const cols = columnsRemote.map((c, index) => ({
            ...c,
            order: index
          }));
          this.allParentColumns.forEach(col => {
            const found = cols.find(c => c.key === col.key);
            if (found) {
              columnsToRender.push({
                ...col,
                order: found.order,
                defaultShow: true
              });
            } else {
              remainingColumns.push({
                ...col,
                defaultShow: false
              });
            }
          });

          columnsToRender = columnsToRender.sort(compareFnAsc).map(col => {
            const { order, ...oldCol } = col;
            return oldCol;
          });
        }

        if (this.customRenders) {
          this.customRenders.forEach(cRender => {
            const foundCol = columnsToRender.find(col =>
              cRender.compareFn(col)
            );
            if (foundCol) {
              foundCol.render = cRender.render;
            }
          });
        }

        this.allParentColumns = [...remainingColumns, ...columnsToRender];
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onColumnsOrderChanged({
                          newCols = []
                        }: {
    oldCols: ITableColumn[];
    newCols: ITableColumn[];
  }) {
    const columnsToUpdate: Pick<ITableColumn, 'title' | 'key'>[] = newCols.map(
      normalizeDataToUpdate
    );
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            columnsToUpdate
          )
        ),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
        }
      });
  }

  onResetColumnSettings() {
    const columnsToUpdate: Pick<ITableColumn,
      'title' | 'key'>[] = this.parentColumns
      .filter(col => col.defaultShow || col.locked)
      .map(normalizeDataToUpdate);
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            columnsToUpdate
          )
        ),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
        }
      });
  }
}
