import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-package-suggestion',
  templateUrl: './package-suggestion.component.html',
  styleUrls: ['./package-suggestion.component.scss']
})
export class PackageSuggestionComponent {

  @Input() label = 'package';
  @Input() control: FormControl;

  options: any[] = [];

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.options = [];
      return;
    }

    this.refService.suggestPackages<any>({
      search_text: value
    }).subscribe(({ rows }) => {
      this.options = rows.map(r => ({
        id: r._id,
        name: r._name,
      }))
    });
  }, 500);

  constructor(
    private refService: ReferenceService
  ) { }
}
