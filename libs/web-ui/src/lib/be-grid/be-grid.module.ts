import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { NzTableModule } from 'ng-zorro-antd';
import { BeGridComponent } from './be-grid.component';
import { ColComponent } from './components/col/col.component';
import { GridCellTemplate, GridHeaderTemplate } from './directives/col.directive';
import { ExpandedComponentTemplate } from './directives/expanded-component.directive';
import { FormatDistancePipe } from './pipes/format-distance.pipe';
import { FormatDurationPipe } from './pipes/format-duration.pipe';
import { I18nCurrencyPipe } from './pipes/i18n-currency.pipe';
import { I18nDatePipe } from './pipes/i18n-date.pipe';
import { I18nDecimalPipe } from './pipes/i18n-decimal.pipe';
import { TransformGridDataPipe } from './pipes/transform-grid-data.pipe';
import { CellComponent } from './components/cell/cell.component';
import { ArrayPipe } from './pipes/array.pipe';

const COMPONENTS = [BeGridComponent, ColComponent];
const DIRECTIVES = [GridCellTemplate, GridHeaderTemplate, ExpandedComponentTemplate];
const PIPES = [
  TransformGridDataPipe,
  I18nDecimalPipe,
  I18nCurrencyPipe,
  I18nDatePipe,
  FormatDurationPipe,
  FormatDistancePipe,
];

@NgModule({
  declarations: [...COMPONENTS, ...DIRECTIVES, ...PIPES, CellComponent, ArrayPipe],
  exports: [...COMPONENTS, ...DIRECTIVES, ...PIPES],
  imports: [
    CommonModule,
    NzTableModule,
    TranslocoModule,
  ],
  providers: [...PIPES],
})
export class BeGridModule {
}
