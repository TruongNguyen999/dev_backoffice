import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-customer-group-suggestion',
  templateUrl: './customer-group-suggestion.component.html',
  styleUrls: ['./customer-group-suggestion.component.scss']
})
export class CustomerGroupSuggestionComponent {
  @Input() label = 'customer_groups';
  @Input() control: FormControl;

  optionList: any[] = [];
  displayTips = true;

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.optionList = [];
      this.displayTips = true;
      return;
    }

    this.displayTips = false;
    this.refService.suggestCustomerGroups({
      search_text: value
    }).subscribe(res => {
      this.optionList = res.data.CustomerGroups.map(r => ({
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
