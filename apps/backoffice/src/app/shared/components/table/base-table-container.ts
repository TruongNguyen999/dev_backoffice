import { EventEmitter, Input, Output } from '@angular/core';
import { TableConfigurationComponent } from '@bo/shared/components/table/table-configuration/table-configuration.component';
import { ITableColumn, ITableConfigLabel } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd';

export abstract class BaseTableContainer {
  @Input() title = null;
  @Input() showCheckbox = false;
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() withConfigColumns = true;
  @Input() labels: ITableConfigLabel = {
    left: '',
    right: ''
  };
  @Input() useFrontPagination: boolean;
  @Input() isShowSizeChanger = true;

  @Input() isBordered = true;
  @Input() size: 'small' | 'middle' | 'default' = 'middle';
  @Input() isOptimisticUpdate = true;

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() selectAll = new EventEmitter<boolean>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() columnsOrderChanged = new EventEmitter<{ oldCols: ITableColumn[], newCols: ITableColumn[] }>();
  @Output() resetColumnSettings = new EventEmitter<void>();
  columns: ITableColumn[] = [];

  protected constructor(
    public modalService: NzModalService,
    public transloco: TranslocoService
  ) {
  }

  openColumnsSetting() {
    const { left, right } = this.buildColumnsSetting();
    const ref = this.modalService.create({
      nzStyle: {
        paddingBottom: 0
      },
      nzWrapClassName: 'be-modal-scroll-body',
      nzTitle: 'Table Configurations',
      nzContent: TableConfigurationComponent,
      nzComponentParams: {
        left,
        right
      },
      nzFooter: [
        {
          label: 'Cancel',
          onClick: (c) => {
            ref.close();
            // handle cancel
          }
        },
        {
          label: 'Reset',
          type: 'sub-danger',
          onClick: (c) => {
            ref.close();
            this.openResetConfirmDialog();
          }
        },
        {
          label: 'OK',
          type: 'primary',
          onClick: (v) => {
            ref.close();
            if (v.colChanged) {
              const newRight = v.newOrder.right;
              const oldCols = this.columns;
              const newCols = newRight.map((c, index) => {
                return {
                  ...c.value,
                  order: index
                };
              });
              this.columnsOrderChanged.emit({
                oldCols,
                newCols
              });

              if (this.isOptimisticUpdate) {
                this.columns = newCols;
              }
            }
          }
        }
      ]
    });
  }

  openResetConfirmDialog() {
    const title = this.transloco.translate('reset_column_setting_confirm');
    const ref = this.modalService.confirm({
      nzTitle: title,
      nzOkText: 'Yes',
      nzOkType: 'danger',
      nzOnOk: () => {
        ref.close();
        this.resetColumnSettings.emit();
      },
      nzCancelText: 'No'
    });
  }

  abstract buildColumnsSetting();
}
