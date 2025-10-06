import { Directive } from '@angular/core';
import { onlineBookingThemes } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { Observable, of } from 'rxjs';

@Directive({
  selector: '[beTheme]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ThemeDirective,
    },
  ],
})
export class ThemeDirective {
  options$: Observable<{ key: any; label: string }[]> = of(onlineBookingThemes);
}
