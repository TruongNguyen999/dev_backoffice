import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { negate } from 'lodash-es';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';

@Component({
  selector: 'be-payment-methods',
  templateUrl: './payment-methods.component.html',
  styleUrls: ['./payment-methods.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: PaymentMethodsComponent,
      multi: true,
    },
  ],
})
export class PaymentMethodsComponent extends BaseControlValueAccessor
  implements OnInit {
  @Input() mode: 'default' | 'multiple' | 'tags' = 'multiple';
  @Input() placeHolder = 'all_methods';

  @Input() excludeGiftCards = false;

  options$: Observable<{ key: string; label: string }[]>;

  constructor(
    private refService: ReferenceService,
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    this.options$ = this.refService.getPaymentMethods().pipe(
      map(res => {
        const rows = res.data.PaymentMethods || [];
        if (this.excludeGiftCards) {
          return rows.filter(m => !['giftcard', 'voucher'].includes(m.type));
        }

        return rows;
      }),
      map(data => {
        const rows = data || [];
        return rows.map(i => ({ key: i.id, label: i.name }));
      }),
    );
  }
}
