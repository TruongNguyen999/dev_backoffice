import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

@Directive({
  selector: '[beSurveyQuestions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SurveyQuestionsDirective,
    },
  ],
})
export class SurveyQuestionsDirective {

  constructor(private refService: ReferenceService) { }

  options$: Observable<
    { key: string; label: string }[]
    > = this.refService.getSurveyQuestions().pipe(
    map(data => data.map(i => ({ key: i.id, label: i.title }))),
    startWith([]),
  );
}
