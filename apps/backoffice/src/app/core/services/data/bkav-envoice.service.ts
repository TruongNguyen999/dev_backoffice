import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable, throwError } from 'rxjs';
import { StorageKey, StorageService } from '@bo/core/services';
import { take, switchMap } from 'rxjs/operators';
import { CurrentUser } from '@bo/core/models/user.model';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BkavEnvoiceService {
  private prefixPath = `${environment.apiUrl}/bkav-einvoice`;
  private prefix = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private storage: StorageService) {}

  // cấu hình thông tin Hoá đơn điện tử
  merchantInfo(id: string): Observable<any> {
    return this.http
      .get<IApiResponse<{ invoiceConfig: any }>>(
        `${this.prefix}/e-invoice/merchant-info/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.invoiceConfig) {
            return res.data;
          }
          return null;
        }),
      );
  }
  createBkav(id: string, payload: any): Observable<IApiResponse<any>> {
    const url = `${this.prefix}/Orders/${id}/issue-invoice`;
    console.log('URL truyền vào :', url);
    return this.http.post<IApiResponse<any>>(url, payload);
  }

  sendInvoiceEmail(
    invoiceGUID: string,
    email: string,
    phone: string,
  ): Observable<any> {
    return this.storage.get(StorageKey.CurrentUser).pipe(
      take(1),
      switchMap((user: unknown) => {
        const currentUser = user as CurrentUser;
        const companyId = currentUser.company_id;

        if (!companyId) {
          return throwError(() => new Error('company_id not found in user'));
        }

        const body = {
          companyId: companyId,
          CmdType: 911,
          CommandObject: [
            {
              Invoice: {
                InvoiceGUID: invoiceGUID,
                ReceiverEmail: email,
                ReceiverMobile: phone,
              },
            },
          ],
        };

        return this.http.post(`${this.prefixPath}/revice-email`, body);
      }),
    );
  }
}
