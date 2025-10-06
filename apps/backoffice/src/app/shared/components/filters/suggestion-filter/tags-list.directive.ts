import { Directive, Input } from '@angular/core';
import { TAG_GROUPS } from '@bepos/models-v1';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';
import { map } from 'rxjs/operators';

@Directive({
  selector: '[beTagsList]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: TagsListDirective
    }
  ]
})
export class TagsListDirective implements ISuggestionDirective {

  @Input() groups: TAG_GROUPS[] = [];

  constructor(private refService: ReferenceService) { }

  getOptions(body) {
    return this.refService.getTagsList({
      ...body,
      groups: this.groups
    }).pipe(
      map(response => {
        if (response.error !== 0) {
          throw new Error(response.msg || 'Lỗi khi lấy danh sách tags');
        }
        return response.data.Tags || [];
      })
    );
  }

}
