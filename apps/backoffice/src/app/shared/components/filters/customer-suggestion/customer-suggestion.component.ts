import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-customer-suggestion',
  templateUrl: './customer-suggestion.component.html',
  styleUrls: ['./customer-suggestion.component.scss']
})
export class CustomerSuggestionComponent {
  @Input() label = 'customer';
  @Input() control: FormControl;

  displayTips = true;
  options: any[] = [];

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.options = [];
      this.displayTips = true;
      return;
    }

    this.displayTips = false;
    this.refService
      .suggestCustomers<any>({
        search_text: value
      })
      .subscribe(res => {
        this.options = res.data.Customers.map(r => ({
          id: r._id,
          name: r._full_name
        }));
      });
  }, 500);

  constructor(private refService: ReferenceService) {}
}
