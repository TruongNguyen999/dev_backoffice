import { Directive } from '@angular/core';
import { IndustryProductGroupStatusOptions, ProductTypeConstants } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
    selector: '[industryProductGroupStatuses]',
    providers: [
        {
            provide: SelectDirective,
            useExisting: IndustryProductGroupStatusesDirective,
        },
    ],
})
export class IndustryProductGroupStatusesDirective {
    constructor(private transloco: TranslocoService) { }

    options$: Observable<
        { key: any; label: string }[]
    > = this.transloco.langChanges$.pipe(
        switchMap(lang => this.transloco.selectTranslation(lang)),
        map(trans => {
            const rawList = IndustryProductGroupStatusOptions.list();
            return rawList.map(item => ({
                key: item.key,
                label: trans[item.label] || item.label,
            }));
        }),
    );
}
