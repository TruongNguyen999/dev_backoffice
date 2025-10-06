import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, QueryList, ViewChild } from '@angular/core';
import { ColComponent, DualBoxComponent } from '@bepos/web-ui';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { ITableColumn } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd';
import { combineLatest, of, Subject } from 'rxjs';
import { first, map, mergeMap, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-table-config-v2',
  templateUrl: './be-table-config.component.html',
  styleUrls: ['./be-table-config.component.scss'],
})
export class BeTableConfigComponent implements OnInit, OnDestroy {

  @Input() reportId: string;
  @Input() isVisible = false;
  @Input() columns: QueryList<ColComponent>;

  @Output() onDisplayColumnsChanged = new EventEmitter<ColComponent[]>();
  @Output() onClose = new EventEmitter();
  @ViewChild('dualBox', { static: true }) dualBox: DualBoxComponent;


  displayColumns: ColComponent[] = [];
  hidedColBox = {
    boxes: [],
    label: '',
  };
  visibleColBox = {
    boxes: [],
    label: '',
  };

  destroyed$ = new Subject<void>();

  constructor(
    protected transloco: TranslocoService,
    protected appCtx: AppContext,
    protected empService: EmployeeService,
    public modalService: NzModalService,
  ) {
  }

  ngOnInit() {
    this.setupColumns();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  setupColumns() {
    // const remoteColumns$ = this.appCtx.employeeId$.pipe(
    //   first(),
    //   switchMap(empId =>
    //     this.empService.getColumnSettingsForReport(empId, this.reportId),
    //   ),
    //   map(x => (x && x.columns ? x.columns : [])),
    // );
    const remoteColumns$ = of(this.columns);
    combineLatest([
      this.transloco.langChanges$.pipe(switchMap(lang => this.transloco.selectTranslation(lang))),
      remoteColumns$,
    ]).subscribe(([trans, remoteColumns]) => {
      if (remoteColumns.length === 0 || !remoteColumns) {
        this.displayColumns = this.columns.map(col => ({
          ...col,
          header: col.header,
          type: col.type,
          key: col.key,
        })) as ColComponent[];
      } else {
        this.displayColumns = remoteColumns.map(remoteCol => {
          const foundCol = this.columns.find(col => col.key === remoteCol.key);
          if (!foundCol) return;

          return {
            ...foundCol,
            header: foundCol.header,
            type: foundCol.type,
            key: remoteCol.key,
          } as ColComponent;
        }).filter(c => !!c);
      }

      this.onDisplayColumnsChanged.emit(this.displayColumns);

      this.hidedColBox = {
        label: trans['hide_column'],
        boxes: this.columns
          .filter(c => remoteColumns.length > 0 && !remoteColumns.some(remoteCol => remoteCol.key === c.key))
          .map((c, index) => ({
            label: trans[c.header],
            order: index,
            value: c,
          })),
      };

      this.visibleColBox = {
        label: trans['visible_column'],
        boxes: this.displayColumns.map((col, index) => ({
          label: trans[col.header],
          order: index,
          value: col,
        })),
      };
    });
  }

  onSubmitConfig() {
    this.onClose.emit();

    this.displayColumns = this.dualBox.rightBoxes.map(b => b.value);
    this.onDisplayColumnsChanged.emit(this.displayColumns);

    const colsForUpdate = this.displayColumns.map(c => ({ key: c.key, title: c.header }));
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            colsForUpdate,
          ),
        ),
        takeUntil(this.destroyed$),
      )
      .subscribe();
  }

  openResetConfirmDialog() {
    const title = this.transloco.translate('reset_column_setting_confirm');
    const ref = this.modalService.confirm({
      nzTitle: title,
      nzOkText: this.transloco.translate('yes'),
      nzOkType: 'danger',
      nzOnOk: () => {
        ref.close();
        this.onResetColumnSettings();
      },
      nzCancelText: this.transloco.translate('no')
    });
  }

  onResetColumnSettings() {
    this.onClose.emit();

    const columnsToUpdate: Pick<ITableColumn, 'title' | 'key'>[] = this.columns.map(c => ({
      key: c.key,
      title: c.header,
    }));
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            columnsToUpdate,
          ),
        ),
        takeUntil(this.destroyed$),
      )
      .subscribe(() => {
        this.hidedColBox = {
          label: this.transloco.translate('hide_column'),
          boxes: [],
        };

        this.visibleColBox = {
          label: this.transloco.translate('visible_column'),
          boxes: this.columns.map((col, index) => ({
            label: this.transloco.translate(col.header),
            order: index,
            value: col,
          })),
        };
      });
  }
}
