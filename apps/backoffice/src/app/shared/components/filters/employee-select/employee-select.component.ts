import { Component, forwardRef, Input, OnInit, Optional, Provider } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data';
import { debounce, isEmpty } from 'lodash-es';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';

const employeeSelectProvider: Provider = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => EmployeeSelectComponent),
  multi: true,
};

@Component({
  selector: 'be-employee-select',
  templateUrl: './employee-select.component.html',
  styleUrls: ['./employee-select.component.scss'],
  providers: [employeeSelectProvider],
})
export class EmployeeSelectComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label: string;
  @Input() labelParams: { [p: string]: string };

  optionList: any[] = [];

  page = 1;
  size = 10;

  lastSearchText = '';

  listHasControlValue = false;

  onSearch = debounce((value: string) => {
    this.page = 1;
    this.size = 10;
    this.lastSearchText = value || '';

    this.getAndSetOptionList();
  }, 500);

  compareWith = (o1, o2) => (o1 && o2 ? o1.value === o2.value : o1 === o2);

  constructor(
    @Optional() controlContainer: ControlContainer,
    private refService: ReferenceService,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    this.getAndSetOptionList();
  }

  onScrollToBottom() {
    this.page += 1;
    this.getAndSetOptionList(this.optionList);
  }

  getEmployees() {
    return this.refService.getEmployees({
      search_text: this.lastSearchText,
      page: this.page,
      size: this.size,
    });
  }

  modelChange(value: any) {
    if (isEmpty(value)) {
      this.page = 1;
      this.size = 10;
      this.lastSearchText = '';
      this.getAndSetOptionList();
    }
  }

  private getAndSetOptionList(startList = []) {
    this.optionList = startList;
    this.getEmployees().subscribe(res => {
      this.optionList = this.optionList.concat(res.data.Employees.map(toOption));
      this.listHasControlValue = !!this.optionList.find(op =>
        this.control.value ? op.value === this.control.value.value : false,
      );
    });
  }

}

function toOption(response: any) {
  return {
    value: response._id,
    label: response._name,
  };
}
