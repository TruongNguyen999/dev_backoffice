import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { AngularFireStorage } from '@angular/fire/storage';
import { IMPORT_TYPES, IUploadProgress } from '@bepos/models-v1';
import { generatePushId } from '@bo/core/utils';
import { saveAs } from 'file-saver';
import { Observable } from 'rxjs';
import { getCrmEndpoint, getInventoryEndpoint, getStaffEndpoint } from './constants/end-points';

@Injectable({
  providedIn: 'root',
})
export class ImportService {
  prefixPath = getInventoryEndpoint() + '/api/products';
  customerPrefixPath = getCrmEndpoint() + '/api/customers';
  staffPrefixPath = getStaffEndpoint() + '/api/employees';

  templateUrls = {
    [IMPORT_TYPES.CUSTOMERS]: '/api/crm/customers/import/template',
    [IMPORT_TYPES.PRODUCT_SERVICES]: this.prefixPath + '/download-template/service/v1',
    // [IMPORT_TYPES.UPDATE_PRODUCTS]: this.prefixPath + '/download-template/update-product/v1',
    [IMPORT_TYPES.UPDATE_PRODUCTS]: '/api/inventory/products/update/product/template',
    [IMPORT_TYPES.UPDATE_SERVICES]: '/api/inventory/products/update/service/template',
    [IMPORT_TYPES.PRODUCTS]: this.prefixPath + '/download-template/product/v1',
    [IMPORT_TYPES.PACKAGES]: '/api/inventory/products/package/import/template',
    [IMPORT_TYPES.STAFF]: '/api/hr/employees/import/template',
    [IMPORT_TYPES.ADJUSTMENT_ORDER]: '/api/inventory/adjustment-orders/import/template',
  };

  importUrls = {
    [IMPORT_TYPES.CUSTOMERS]: '/api/crm/customers/import',
    [IMPORT_TYPES.PRODUCT_SERVICES]: this.prefixPath + '/import/service/v1',
    // [IMPORT_TYPES.UPDATE_PRODUCTS]: this.prefixPath + '/update/product/v1',
    [IMPORT_TYPES.UPDATE_PRODUCTS]: '/api/inventory/products/update/product',
    [IMPORT_TYPES.UPDATE_SERVICES]: '/api/inventory/products/update/service',
    [IMPORT_TYPES.PRODUCTS]: this.prefixPath + '/import/product/v1',
    [IMPORT_TYPES.PACKAGES]: '/api/inventory/products/package/import',
    [IMPORT_TYPES.STAFF]: '/api/hr/employees/import',
    [IMPORT_TYPES.ADJUSTMENT_ORDER]: '/api/inventory/adjustment-orders/import',
  };

  constructor(
    private http: HttpClient,
    private storage: AngularFireStorage,
    private db: AngularFirestore,
  ) {
  }

  downloadErrorFile(url: string) {
    return this.storage
      .ref(url)
      .getDownloadURL()
      .subscribe(downloadUrl => saveAs(downloadUrl, 'ErrorFile.xlsx'));
  }

  downloadTemplate(type: IMPORT_TYPES, urlSuffix: string = '') {
    return this.http.post(
      this.templateUrls[type] + urlSuffix,
      {},
      { responseType: 'blob' },
    );
  }

  importData(file: File, type: IMPORT_TYPES, id: string = generatePushId()): Observable<IUploadProgress> {
    const formData: FormData = new FormData();
    formData.append('files', file, file.name);

    this.http
      .stopAddingContextData()
      .post(this.importUrls[type], formData, {
        headers: { id },
      }).subscribe(() => {
    });

    return this.watchProgress(id);
  }

  private watchProgress(pid: string) {
    return this.db
      .collection('data_imports_v2')
      .doc<IUploadProgress>(pid)
      .valueChanges();
  }
}
