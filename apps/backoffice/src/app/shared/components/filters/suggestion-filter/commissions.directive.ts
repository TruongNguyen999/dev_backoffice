import { Directive } from '@angular/core';
import { StaffService } from '@bo/core/services/data/staff.service';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beCommissions]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: CommissionsDirective
    }
  ]
})

export class CommissionsDirective {

  constructor(
    private staffService: StaffService
  ) {

  }

  getOptions(body) {
    return this.staffService.getCommissionList({ ...body, size: null }).pipe(map(res => {
      if (res && res['data']) {
        const { commissions: rows = [], meta = {} } = res['data'] || {};
        if (rows && Array.isArray(rows)) {
          return rows.map(item => {
            const commission = {
              ...item,
              name: item.plan_name,
              id: item.origin_id
            };
            return commission;
          })
        }
        return [];
      }
      return res;
    }));
  }
}
