import { Directive } from '@angular/core';
import { LABEL_TYPES } from '@bo/core/services/label-printers/shared';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[bePrintLabelType]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: PrintLabelTypeDirective
    }
  ]
})
export class PrintLabelTypeDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string, label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: LABEL_TYPES.TSC31, label: trans['label.' + LABEL_TYPES.TSC31] },
        { key: LABEL_TYPES.JEWELRY, label: trans['label.' + LABEL_TYPES.JEWELRY] },
      ]
    })
  );
}
