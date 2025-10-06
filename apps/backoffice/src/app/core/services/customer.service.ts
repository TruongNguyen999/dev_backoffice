import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { AngularFireStorage } from '@angular/fire/storage';
import {
  ICustomerRequest,
  IPackageVM,
  IUploadProgress,
  UserInfo,
} from '@bepos/models-v1';
import { AuthService } from '@bo/auth/services/auth.service';
import { Language } from '@bo/core/constants/languages';
import {
  getCrmEndpoint,
  getSaleEndpoint,
} from '@bo/core/services/data/constants/end-points';
import { generatePushId } from '@bo/core/utils';
import { addModifiedFields } from '@bo/core/utils/add-audit-fields';
import { environment } from 'apps/backoffice/src/environments/environment';
import { saveAs } from 'file-saver';
import { defer, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { IApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  //private prefixPath =  getCrmEndpoint() + '/api/customers';
  private prefixPath = `${environment.apiUrl}/Customers`;
  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private storage: AngularFireStorage,
    private db: AngularFirestore,
  ) { }

  getAll<T = any>(body: ICustomerRequest) {
    return this.http.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
      `${this.prefixPath}/findAll`,
      {
        ...body,
      },
    );
  }
  getAllV2<T = any>(param: any): Observable<IApiResponse<{ Customers: any[]; meta: any }>> {
    let params = new HttpParams();
    if (param && param.search_text) {
      params = params.set('search', param.search_text);
    }
    if (param && param.page) {
      params = params.set('page', param.page.toString());
    }
    if (param && param.limit) {
      params = params.set('limit', param.limit.toString());
    }
    console.log('getAll params:', params.toString());
    return this.http.post<IApiResponse<{ Customers: any[]; meta: any }>>(
      `${this.prefixPath}/findAll`,
      null,
      { params }
    );
  }
  getAllExcel<T = any>(param: any): Observable<IApiResponse<{ Customers: any[]; meta: any }>> {
    let params = new HttpParams();
    if (param && param.search_text) {
      params = params.set('search', param.search_text);
    }

    return this.http.post<IApiResponse<{ Customers: any[]; meta: any }>>(
      `${this.prefixPath}/findAllExcel`,
      null,
      { params }
    );
  }
  create(body) {
    return this.http.post<IApiResponse>(this.prefixPath + '/create', body);
  }
  importCustomers(customers: any[]): Observable<any> {
    return this.http.post(`${this.prefixPath}/importCustomers`, customers);
  }


  getAllCustomer(body: any): Observable<any[]> {
    return this.http
      .post<IApiResponse<{ Customers: any[] }>>(
        `${this.prefixPath}/findAll`,
        body,
      )
      .pipe(
        map(res => {
          const customer =
            res && res.data && Array.isArray(res.data.Customers)
              ? res.data.Customers
              : [];
          return customer;
        }),
      );
  }
  findAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];

    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.PaymentMethods)
            ? res.data.PaymentMethods
            : [];

        const meta =
          res && res.data && res.data.meta
            ? res.data.meta
            : {
              total: 0,
              page: queryParams.page || 1,
              limit: queryParams.limit || 10,
            };

        return { rows, meta };
      }),
    );
  }

  getOne(id: string) {
    return this.db
      .collection('customers')
      .doc(id)
      .get()
      .pipe(map(snapshot => ({ ...snapshot.data(), id })));
  }

  update(id: string, body: any, employeeId, userId) {
    const newBody = addModifiedFields(body, {
      employeeId,
      userId,
    });

    return defer(() =>
      this.getCollections()
        .doc(id)
        .set(newBody, { merge: true }),
    );
  }

  downloadTemplate() {
    return this.http
      .post(
        this.prefixPath + '/download-template/v1',
        { type: 'customer' },
        { responseType: 'blob' },
      )
      .subscribe(blob => saveAs(blob, 'CustomerTemplate.xlsx'));
  }

  downloadErrorFile(url: string) {
    return this.storage
      .ref(url)
      .getDownloadURL()
      .subscribe(downloadUrl => saveAs(downloadUrl, 'ErrorFile.xlsx'));
  }

  downloadCustomerReports(body) {
    return this.http.post(
      this.prefixPath + '/api/crm/customers/download',
      body,
      { responseType: 'blob' },
    );
  }

  upload(
    file: File,
    userInfo: UserInfo,
    lang: Language,
  ): Observable<IUploadProgress> {
    const id = generatePushId();

    const path = this.uploadUrl(userInfo.company_id, id);

    return defer(() => this.storage.upload(path, file)).pipe(
      switchMap(() => this.registerFile(path, userInfo, lang)),
      switchMap(({ pid }: { pid: string }) => this.watchProgress(pid)),
    );
  }

  retrievePackagesByCustomer(customer_id: string): Observable<IPackageVM[]> {
    return this.http
      .post<{ rows: IPackageVM[] }>(
        this.prefixPath + '/api/packages/by-customer/v1',
        {
          customer_id,
        },
      )
      .pipe(map(res => res.rows));
  }

  private watchProgress(pid: string) {
    return this.db
      .collection('data_imports')
      .doc<IUploadProgress>(pid)
      .valueChanges();
  }

  private registerFile(filePath: string, userInfo: UserInfo, lang: Language) {
    return this.http.post(
      this.prefixPath + '/data_import/api/import/register/v1',
      {
        company_id: userInfo.company_id,
        type: 'customer',
        file: filePath,
        employee_id: userInfo.employee_id,
        user_id: this.auth.user.uid,
        lang,
      },
    );
  }

  private uploadUrl(companyId, id) {
    return (
      this.prefixPath +
      `companies/${companyId}/import_files/customer/${id}.xlsx`
    );
  }

  private getCollections() {
    return this.db.collection('customers');
  }

  getCustomerDetail(id) {
    return this.http.get(this.prefixPath + `/api/crm/customers/${id}`);
  }
}
