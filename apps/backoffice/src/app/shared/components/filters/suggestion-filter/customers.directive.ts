import { Directive } from '@angular/core';
import { CrmService, ReferenceService } from '@bo/core/services/data';
import { isEmptyString } from '@bo/shared/utils/strings';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';

@Directive({
  selector: '[beCustomers]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: CustomersDirective,
    },
  ],
})
export class CustomersDirective implements ISuggestionDirective {
  constructor(private refService: ReferenceService, private crmService: CrmService) {
  }

  getOptions(body) {
    return this.refService.getCustomers<any>(body).pipe(
      map(res => {
        // console.log('-------------------CustomersDirective getOptions', res.data.Customers);
        return {
          rows: res.data.Customers.map(row => {
            const phoneNumber = isEmptyString(row._mobile_phone)
              ? ''
              : ` - (${row._mobile_phone})`;
            return {
              ...row,
              _name: getEmployeeFullName(row) + phoneNumber,
            };
          }),
        };
      }),
    );
  }

  toOption(response: any) {
    const value = response.id || response.value;

    if (!value) return null;
    return {
      value: value,
      label: response._name || response.label,
    }
  }

  getByIds(ids: string[]) {
    return this.crmService.getCustomersByIds(ids).pipe(
      map(({ rows }) => rows.map(c => ({ value: c.id, label: [c.first_name, c.mid_name, c.last_name].filter(i => !!i).join(' ') }))),
    );
  }
}
