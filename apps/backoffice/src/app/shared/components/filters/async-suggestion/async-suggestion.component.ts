import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';
import { map } from 'rxjs/operators';

@Component({
  selector: 'be-async-suggestion',
  templateUrl: './async-suggestion.component.html',
  styleUrls: ['./async-suggestion.component.scss']
})
export class AsyncSuggestionComponent {
  @Input() label = 'hash_tags';
  @Input() control: FormControl;
  @Input() search: any;

  optionList: any[] = [];
  displayTips = true;

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.optionList = [];
      this.displayTips = true;
      return;
    }

    this.displayTips = false;
    this.search({
      search_text: value
    }).subscribe(({ rows }) => {
      this.optionList = rows.map(r => ({
        id: r._id,
        name: r._name,
      }))
    });
  }, 500);

  constructor(
    private refService: ReferenceService,
  ) {

  }
}
