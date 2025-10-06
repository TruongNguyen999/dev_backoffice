import { Directive } from '@angular/core';
import { CashBookService } from '@bo/core/services/data';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beTransactionType]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: TransactionTypeDirective,
    },
  ],
})
export class TransactionTypeDirective implements ISuggestionDirective {
  constructor(
    private cashBookService: CashBookService
  ) { }

  getOptions(body) {
    return this.cashBookService.getTransactionTypes({ ...body, size: null }).pipe(map(res => {
      res.rows = res.map(item => item)
      return res;
    }));
  }
}