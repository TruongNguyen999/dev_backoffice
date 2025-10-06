import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IVoucherDetail } from '@bepos/models-v1';
import { VoucherService } from '@bo/core/services/data';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class VoucherDetailsService {
  voucher: IVoucherDetail;

  constructor(
    private voucherService: VoucherService,
    private route: ActivatedRoute,
  ) {}

  loadVoucher() {
    this.route.paramMap
      .pipe(
        switchMap(params =>
          this.voucherService.retrieveVoucherDetail<IVoucherDetail>({ id: params.get('id') }),
        ),
      )
      .subscribe((voucher) => {
        this.voucher = voucher;
      });
  }
}
