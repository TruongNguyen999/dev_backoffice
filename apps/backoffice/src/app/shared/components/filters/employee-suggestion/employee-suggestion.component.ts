import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-employee-suggestion',
  templateUrl: './employee-suggestion.component.html',
  styleUrls: ['./employee-suggestion.component.scss']
})
export class EmployeeSuggestionComponent {
  @Input() label = 'employees';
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
    this.refService.searchEmployees({
      search_text: value
    }).subscribe(res => {
      this.optionList = res.data.Employees.map(r => ({
        id: r._id,
        name: r._full_name,
      }))
    });
  }, 500);

  constructor(
    private refService: ReferenceService,
  ) {

  }
}
